import { describe, it, expect, beforeAll, afterAll } from "vitest";

describe("window globals", () => {
  let installElectronWindow;
  let installNoFrameElement;

  beforeAll(async () => {
    globalThis.window = {
      innerWidth: 1200,
      innerHeight: 800,
      frameElement: { tagName: "IFRAME" },
      focused: 0,
      focus() {
        this.focused++;
      },
    };
    globalThis.document = { body: { style: {} } };
    ({ installElectronWindow, installNoFrameElement } =
      await import("./window.js"));
  });

  afterAll(() => {
    delete globalThis.window;
    delete globalThis.document;
  });

  it("gives Obsidian a window it can ask whether it is minimized and focus", () => {
    installElectronWindow();
    expect(window.electronWindow.isMinimized()).toBe(false);
    window.electronWindow.focus();
    expect(window.focused).toBe(1);
  });

  it("hides the page that frames Obsidian, so its menus open", () => {
    installNoFrameElement();
    expect(window.frameElement).toBeNull();
  });
});
