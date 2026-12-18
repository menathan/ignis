import {
  registerPopupWindow,
  unregisterPopupWindow,
  windowShim,
} from "../electron/remote/window.js";
import { showVaultManager } from "../ui-registry.js";

// Obsidian reaches its own window through window.electronWindow, as when it focuses a leaf while
// the page lacks focus: a page in a background tab, or one framed in another page. In a browser
// that window is the window shim's.
export function installElectronWindow() {
  window.electronWindow = windowShim._current();
}

// Obsidian places a menu by walking up window.frameElement, reading each frame element's `win`,
// which only an element of Obsidian's own documents has. A page framed by another page of the same
// origin would hand Obsidian that page's frame element, and every menu would fail to open, so
// Obsidian's window has no frame element, as its Electron window has none.
export function installNoFrameElement() {
  Object.defineProperty(window, "frameElement", {
    configurable: true,
    get: () => null,
  });
}

export function installWindowClose() {
  window.close = function () {
    console.log("[ignis] window.close() blocked");

    // Obsidian's quit flow shows the progress overlay, awaits its pending save work, then calls window.close().
    // Since we don't actually want to close the window, we clean up the progress state instead.
    if (document.body.classList.contains("in-progress")) {
      document.querySelector(".progress-bar-container")?.remove();
      document.body.classList.remove("in-progress");
      return;
    }

    if (!window.__vaultConfig) {
      showVaultManager();
    }
  };
}

export function installWindowOpen() {
  window.__popupIframe = null;
  const _originalOpen = window.open;

  window.open = function (url, target, features) {
    if (url === "about:blank" || (features && features.includes("popup"))) {
      console.log("[ignis] intercepted popup:", url, features);

      registerPopupWindow();

      const iframe = document.createElement("iframe");
      iframe.style.cssText =
        "position:fixed;left:-9999px;width:0;height:0;border:none;";

      document.body.appendChild(iframe);
      window.__popupIframe = iframe;

      const iframeWin = iframe.contentWindow;

      iframeWin.require = window.require;
      iframeWin.module = window.module;
      iframeWin.Buffer = window.Buffer;
      iframeWin.process = window.process;
      iframeWin.global = iframeWin;
      iframeWin.globalEnhance = window.globalEnhance;

      iframeWin.close = function () {
        unregisterPopupWindow();
        iframe.remove();
        window.__popupIframe = null;
      };

      return iframeWin;
    }
    return _originalOpen.call(window, url, target, features);
  };
}
