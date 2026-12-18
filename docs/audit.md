# Audit of Ignis at v0.9.1+obsidian.1.15.1

Commit 9c55e7fa94a3bc49b5780cf9c2fb069cc644b728, audited 2026-12-17. Ignis is fit to run on a personal Mac under conditions: its server runs no code from the vaults, confines every file route to the vault by real path (symlinks resolved), and keeps no secret beyond the Obsidian account token, and only when Headless Sync is used. Its risks sit in three places. The container's start script installs `obsidian-headless` from npm unpinned, as root and with install scripts on, and downloads Obsidian's app code with no checksum; that app code then runs in the browser with full access to every vault. The server has no authentication and no Host check, and it checks a WebSocket's Origin only when `WS_ORIGINS` is set, so the local web app in front of it must route by host name, and `WS_ORIGINS` must name that app's origin. Its proxy is an open relay to public hosts by default. Our patches, listed last, remove the supply-chain risks, the `chown -R` of `/vaults`, the crash on a non-string `path`, and the high and critical advisories in the lockfile. Our access secret closes the missing authentication: with `IGNIS_ACCESS_TOKEN` set, a request or WebSocket without it is refused. Two changes are left: `WS_ORIGINS`, a loopback-only port and the access secret, which the app in front of it sets, and atomic writes.

## What was read

### Read in full

- `apps/ignis-server/Dockerfile` (2677 bytes)
- `apps/ignis-server/README.md` (902 bytes)
- `apps/ignis-server/docker-compose.yml` (285 bytes)
- `apps/ignis-server/examples/caddy-authelia/Caddyfile` (352 bytes)
- `apps/ignis-server/examples/caddy-authelia/authelia/configuration.yml` (894 bytes)
- `apps/ignis-server/examples/caddy-authelia/authelia/users_database.yml` (392 bytes)
- `apps/ignis-server/examples/caddy-authelia/docker-compose.yml` (808 bytes)
- `apps/ignis-server/examples/caddy-basic-auth/Caddyfile` (355 bytes)
- `apps/ignis-server/examples/caddy-basic-auth/docker-compose.yml` (615 bytes)
- `apps/ignis-server/package.json` (77 bytes)
- `apps/ignis-server/scripts/build-image.js` (2793 bytes)
- `apps/ignis-server/scripts/entrypoint.sh` (6352 bytes)
- `apps/ignis-server/server/assets/index.html` (3948 bytes)
- `apps/ignis-server/server/assets/manifest.webmanifest` (487 bytes)
- `apps/ignis-server/server/assets/overrides.css` (1124 bytes)
- `apps/ignis-server/server/body-limits.js` (2202 bytes)
- `apps/ignis-server/server/cache/apply.js` (6067 bytes)
- `apps/ignis-server/server/cache/compress.js` (1640 bytes)
- `apps/ignis-server/server/cache/crawl.js` (11277 bytes)
- `apps/ignis-server/server/cache/ignore-suggestions.js` (2819 bytes)
- `apps/ignis-server/server/cache/index.js` (753 bytes)
- `apps/ignis-server/server/cache/invalidate.js` (1010 bytes)
- `apps/ignis-server/server/cache/listeners.js` (1398 bytes)
- `apps/ignis-server/server/cache/metadata-channel.js` (2159 bytes)
- `apps/ignis-server/server/cache/reconcile.js` (2980 bytes)
- `apps/ignis-server/server/cache/state.js` (2454 bytes)
- `apps/ignis-server/server/cache/tree-ops.js` (3685 bytes)
- `apps/ignis-server/server/config.js` (4316 bytes)
- `apps/ignis-server/server/error-handler.js` (601 bytes)
- `apps/ignis-server/server/index.js` (6260 bytes)
- `apps/ignis-server/server/obsidian-account/ob-cli.js` (5696 bytes)
- `apps/ignis-server/server/obsidian-account/signin.js` (3770 bytes)
- `apps/ignis-server/server/plugin-system/config-store.js` (744 bytes)
- `apps/ignis-server/server/plugin-system/discovery.js` (1687 bytes)
- `apps/ignis-server/server/plugin-system/manager.js` (7755 bytes)
- `apps/ignis-server/server/plugin-system/migrate-bridge.js` (1668 bytes)
- `apps/ignis-server/server/plugins/headless-sync/auth.js` (2806 bytes)
- `apps/ignis-server/server/plugins/headless-sync/broadcaster.js` (520 bytes)
- `apps/ignis-server/server/plugins/headless-sync/index.js` (2561 bytes)
- `apps/ignis-server/server/plugins/headless-sync/obsidian/manifest.json` (231 bytes)
- `apps/ignis-server/server/plugins/headless-sync/obsidian/src/api.js` (1686 bytes)
- `apps/ignis-server/server/plugins/headless-sync/obsidian/src/auth.js` (1326 bytes)
- `apps/ignis-server/server/plugins/headless-sync/obsidian/src/core-sync-guard.js` (2387 bytes)
- `apps/ignis-server/server/plugins/headless-sync/obsidian/src/main.js` (3021 bytes)
- `apps/ignis-server/server/plugins/headless-sync/routes.js` (7917 bytes)
- `apps/ignis-server/server/plugins/headless-sync/sync-manager.js` (16060 bytes)
- `apps/ignis-server/server/plugins/headless-sync/sync-options.js` (2074 bytes)
- `apps/ignis-server/server/routes/bootstrap.js` (1696 bytes)
- `apps/ignis-server/server/routes/fs.js` (17237 bytes)
- `apps/ignis-server/server/routes/plugins.js` (1174 bytes)
- `apps/ignis-server/server/routes/proxy/index.js` (5028 bytes)
- `apps/ignis-server/server/routes/proxy/relay.js` (8613 bytes)
- `apps/ignis-server/server/routes/proxy/ssrf-guard.js` (6902 bytes)
- `apps/ignis-server/server/routes/settings.js` (6592 bytes)
- `apps/ignis-server/server/routes/vault-files.js` (1837 bytes)
- `apps/ignis-server/server/routes/vault.js` (5780 bytes)
- `apps/ignis-server/server/routes/version.js` (430 bytes)
- `apps/ignis-server/server/settings.js` (4288 bytes)
- `apps/ignis-server/server/static/cache-headers.js` (1111 bytes)
- `apps/ignis-server/server/static/index-html.js` (1928 bytes)
- `apps/ignis-server/server/static/obsidian-terms.js` (5197 bytes)
- `apps/ignis-server/server/vault/lifecycle.js` (778 bytes)
- `apps/ignis-server/server/version.js` (980 bytes)
- `packages/server-core/package.json` (205 bytes)
- `packages/server-core/src/errors.js` (379 bytes)
- `packages/server-core/src/file-times.js` (218 bytes)
- `packages/server-core/src/index.js` (544 bytes)
- `packages/server-core/src/path-utils.js` (5220 bytes)
- `packages/server-core/src/watcher.js` (8023 bytes)
- `packages/server-core/src/write-coalescer.js` (9972 bytes)
- `packages/server-core/src/ws.js` (6745 bytes)
- `.dockerignore` (159 bytes)
- `build.js` (1515 bytes)
- `package.json` (1186 bytes)
- `.github/FUNDING.yml` (34 bytes)

### Searched

- `packages/shim/src/`, `packages/bridge/src/`, `packages/ui/src/`, `packages/services/src/`, and the remaining files of `apps/ignis-server/server/plugins/headless-sync/obsidian/` (`src/settings-tab.js`, `src/auth-section.js`, `src/sync-log-kinds.js`, `src/sync-log-modal.js`, `src/sync-status-bar.js`, `styles.css`), test files excluded. Patterns: `https?://`, `wss?://`, quoted bare host names (`"name.tld"`), `fetch(`, `XMLHttpRequest`, `new WebSocket`, `EventSource`, `sendBeacon`, `importScripts`, `window.open(`, `.src =`, `new Image`, `Worker(`, `serviceWorker`, `localStorage`, `indexedDB`, `eval(`, `new Function(`, `child_process`, `exec`, `spawn`, `JSON.stringify(`. Every hit was opened and read in context; files cited below were read in full.
- `apps/ignis-server/examples/INSTRUCTIONS.md` and `.github/ISSUE_TEMPLATE/*.yml`, for addresses only.
- `package-lock.json`, with `jq`: `hasInstallScript`, `resolved` outside `https://registry.npmjs.org/`, missing `integrity`, `link`, `extraneous` workspace entries, and the versions of `express`, `ws`, `chokidar`, `archiver`, `@electron/asar`, `qs`, `send`, `serve-static`.
- `apps/ignis-server/server/` and `packages/server-core/src/` for `unhandledRejection`, `uncaughtException`, `cors`, and any read of the `Host` header: none found.

### Not covered

- Obsidian's own code (`app.js` and the rest of the `obsidian-<version>.asar.gz` the start script downloads): not in the repository. Which hosts it contacts, and whether it uses `XMLHttpRequest` or other calls that the shim does not route through `/api/proxy`, is not checked.
- `obsidian-headless` (the `ob` command): not in the repository. What it stores under its home folder (the vault encryption password among it), how it parses arguments, and its own dependencies are not checked.
- How `npm ci` behaves in the Docker build when `apps/docs/package.json` (a workspace in the lockfile) is not copied into the build: not run.
- How Rancher Desktop on macOS applies `chown` inside the container to a bind-mounted folder, and whether file events from the Mac reach `chokidar` through the mount: not checked.
- The browser-side write buffer in `packages/shim/src/fs/write-coalescer.js` and `write-durability.js` (what a closed tab loses): only searched for network calls.
- Binary and image assets (`apps/ignis-server/server/assets/*.png`, `*.webp`, `*.svg`), `apps/docs/`, `docs/ARCHITECTURE.md` (one line cited), tests.
- The published image `nobbe/ignis`: the repository has no CI workflow, so the image is built on the maintainer's machine by `apps/ignis-server/scripts/build-image.js`; whether it matches this commit is not checked.

## Findings

### Network: outside addresses

- **high** The start script downloads `https://github.com/obsidianmd/obsidian-releases/releases/download/v${OBSIDIAN_VERSION}/obsidian-${OBSIDIAN_VERSION}.asar.gz` with `curl -fSL` (redirects followed) and unpacks it with no checksum or signature check; this code is then served to the browser as the app. It runs when the `obsidian-app` volume holds no `index.html` or a different version stamp — `apps/ignis-server/scripts/entrypoint.sh:86`, `apps/ignis-server/scripts/entrypoint.sh:133-138`, `apps/ignis-server/server/index.js:132`
- **high** The start script runs `npm install -g --prefix /usr/local obsidian-headless`, unpinned, from the npm registry, as root, with install scripts enabled and its output hidden, whenever `ob` is not on `PATH`: once per new container (an image upgrade or a recreate), not on a restart of the same container — `apps/ignis-server/scripts/entrypoint.sh:164-180`
- **medium** The Ignis settings tab asks `https://api.github.com/repos/Nystik-gh/ignis/releases/latest` for the latest release each time the tab is first shown in a page session; the call uses the shimmed `fetch`, so it leaves from the server through `/api/proxy` with the Obsidian desktop headers added — `packages/bridge/src/update-check.js:3-10`, `packages/bridge/src/settings/general-tab.js:124`, `packages/shim/src/globals/fetch.js:69-122`
- **medium** Every cross-origin `fetch` the page makes (Obsidian's own, community plugins') goes out from the server through `/api/proxy`, and Obsidian's `requestUrl` does the same; only same-origin URLs and hosts on `directFetchHosts` go straight from the browser — `packages/shim/src/globals/fetch.js:69-122`, `packages/shim/src/electron/ipc-renderer.js:146-163`, `packages/shim/src/electron/ipc-renderer.js:182-185`, `packages/shim/src/util/send-request.js:8-49`
- **info** Every proxied request carries an Obsidian desktop identity: a `user-agent` naming `obsidian/1.15.1` and Electron, and `origin: app://obsidian.md` — `packages/shim/src/util/desktop-identity.js:60-81`, `packages/shim/src/globals/fetch.js:93-97`, `packages/shim/src/util/send-request.js:27-29`
- **info** `api.obsidian.md` (`/user/signin`): a proxied sign-in to this address is intercepted and, when `ob` is installed and the relay fails, retried with `ob login` using the password from the request — `apps/ignis-server/server/obsidian-account/signin.js:3-4`, `apps/ignis-server/server/obsidian-account/signin.js:23-45`, `apps/ignis-server/server/routes/proxy/index.js:141-164`
- **info** `https://easylist.to/easylist/easylist.txt` and `https://easylist.to/easylist/easyprivacy.txt` are handed to Obsidian as its ad-block lists; Ignis does not fetch them, Obsidian's web viewer may (not checked) — `packages/shim/src/electron/ipc-renderer.js:7-10`, `packages/shim/src/electron/ipc-renderer.js:42-48`
- **info** `https://help.obsidian.md/` opens in a new tab when Obsidian's Help action runs — `packages/shim/src/electron/ipc-renderer.js:88-91`
- **info** `shell.openExternal` and the workspace picker open the given URL in a new tab only on a user action — `packages/shim/src/electron/remote/shell.js:2-5`, `packages/bridge/src/commands/workspace-picker.js:28`
- **info** Obsidian's web viewer loads its URL in an iframe straight from the browser — `packages/shim/src/globals/webview.js:64-76`
- **info** Links shown in the Ignis settings tab and notices, reached only on a click: `https://github.com/Nystik-gh/ignis`, `https://ignis.thiefling.com/docs/`, `https://discord.gg/rgyXBAeNMM`, `https://ko-fi.com/nystik`, `https://github.com/sponsors/Nystik-gh`, `https://ignis.thiefling.com/docs/security/remote-access/#running-without-tls`, `https://ignis.thiefling.com/docs/performance/#ignored-paths`, `https://ignis.thiefling.com/docs/sync/#servers-on-a-private-address` — `packages/bridge/src/settings/general-tab.js:8-27`, `packages/bridge/src/settings/general-tab.js:136`, `packages/bridge/src/settings/general-tab.js:376`, `packages/bridge/src/notices/proxy-block-notice.js:7`, `packages/ui/src/components/layout/InsecureContextModal.svelte:48`, `apps/ignis-server/server/routes/proxy/ssrf-guard.js:175`
- **info** Strings never fetched: `http://placeholder.invalid` (a base for URL parsing), `https://github.com/Nystik-gh/ignis` (the bridge plugin's `authorUrl`), the proxy allowlist's suggested hosts `releases.obsidian.md`, `github.com`, `api.github.com`, `raw.githubusercontent.com` — `packages/shim/src/url.js:2`, `packages/shim/src/loader.js:57`, `packages/bridge/src/settings/general-tab.js:351-355`
- **info** Obsidian's own updater is stubbed off — `packages/shim/src/electron/ipc-renderer.js:71-72`, `packages/shim/src/electron/ipc-renderer.js:96`
- **info** All other `fetch`, `XMLHttpRequest` and `WebSocket` calls in the searched packages reach the page's own origin: `/ws` on the page's host, `/api/fs/*`, `/api/vault/*`, `/api/plugins`, `/api/settings`, `/api/version`, `/api/ext/headless-sync/*`, and same-origin plugin scripts — `packages/shim/src/ws-client.js:90-94`, `packages/shim/src/init.js:51-53`, `packages/shim/src/init.js:161-163`, `packages/shim/src/init.js:228-230`, `packages/shim/src/fs/transport.js:118`, `packages/shim/src/fs/transport.js:175-176`, `packages/shim/src/fs/indexer-prefetch.js:173`, `packages/shim/src/virtual-plugin-loader.js:120-132`, `packages/services/src/vault-service.js:1-4`, `packages/services/src/vault-service.js:28-30`, `packages/services/src/vault-service.js:57-59`, `packages/services/src/vault-service.js:117-122`, `packages/bridge/src/plugin-registry.js:8`, `packages/bridge/src/settings/plugin-list.js:14`, `packages/bridge/src/settings/server-plugins-tab.js:14`, `packages/bridge/src/settings/server-settings.js:32`, `packages/bridge/src/settings/server-settings.js:56`, `packages/ui/src/views/VaultManager.svelte:53`, `packages/ui/src/views/SyncSetupModal.svelte:27`, `packages/ui/src/views/SyncSetupModal.svelte:48`, `packages/ui/src/views/sync/CreateVaultForm.svelte:30`, `apps/ignis-server/server/plugins/headless-sync/obsidian/src/api.js:1-4`
- **info** No `EventSource`, `navigator.sendBeacon` or `importScripts` appears in the searched packages; `index.html` loads only same-origin scripts and styles — `apps/ignis-server/server/assets/index.html:7-13`, `apps/ignis-server/server/assets/index.html:49-50`, `apps/ignis-server/server/static/index-html.js:22-55`

### Files and paths

- **info** Every file route resolves the client's path under the vault, rejects a lexical `../` escape, then resolves the real path of the target and of the vault (following symlinks, dangling ones included) and rejects a target outside the vault — `packages/server-core/src/path-utils.js:55-113`, `packages/server-core/src/path-utils.js:128-156`, `apps/ignis-server/server/routes/fs.js:128-152`
- **info** `rename`, `copyFile` and `batch-read` check both paths the same way — `apps/ignis-server/server/routes/fs.js:342-347`, `apps/ignis-server/server/routes/fs.js:385-390`, `apps/ignis-server/server/routes/fs.js:569-573`
- **info** `/vault-files/<vault>/…` checks the decoded path, then serves through `express.static` with the same segments, which decodes once more and refuses `..` (send 0.19.2) — `apps/ignis-server/server/routes/vault-files.js:14-23`, `apps/ignis-server/server/routes/vault-files.js:41-48`, `apps/ignis-server/server/routes/vault-files.js:64-67`
- **info** A vault is only a direct subfolder of `VAULT_ROOT`, looked up by name in a null-prototype map; a symlinked vault folder is followed, so a vault may sit outside `/vaults` by design — `apps/ignis-server/server/config.js:26-56`, `apps/ignis-server/server/config.js:85-87`
- **info** A new or renamed vault name rejects `/ \ : * ? " < > |` and a leading `.` — `apps/ignis-server/server/routes/vault.js:22-36`
- **low** The path check and the file operation are separate calls, so a symlink swapped in between can redirect one operation (a race, needing write access to the vault already) — `packages/server-core/src/path-utils.js:144-155`, `apps/ignis-server/server/routes/fs.js:156-180`
- **medium** A `path` that is not a string (`?path[x]=1`, or `{"path": 1}` in a JSON body) throws a `TypeError` outside the route's `try`; Express 4.22.3 does not catch a rejected async handler and no `unhandledRejection` handler exists, so Node 22 ends the process, and a write in flight is cut — `packages/server-core/src/path-utils.js:133`, `apps/ignis-server/server/routes/fs.js:135-143`, `apps/ignis-server/server/routes/fs.js:156`
- **medium** Any request may delete a whole vault with `DELETE /api/vault/remove?vault=<name>` (recursive, forced); no route is bound to the vault the tab has open, so a community plugin trusted in one vault can read, write and delete every vault — `apps/ignis-server/server/routes/vault.js:183-213`, `apps/ignis-server/server/routes/fs.js:30-43`
- **low** At each start the server deletes `.obsidian/plugins/ignis-bridge` and `.obsidian/plugins/ignis-headless-sync` in every vault and rewrites `community-plugins.json` without them, on one line — `apps/ignis-server/server/plugin-system/migrate-bridge.js:8-31`, `apps/ignis-server/server/index.js:151-154`
- **info** The shim writes extra files into a vault's `.obsidian/`: `workspace.<name>.json` for a tab opened on a named workspace — `packages/shim/src/workspace.js:16-20`
- **info** `chokidar` 3.6.0 watches with its default of following symlinks, so a symlink in a vault to a folder outside it reports that folder's changes (names, sizes, times; no content) — `packages/server-core/src/watcher.js:122-130`
- **info** `/api/vault/list` and `/api/vault/info` return each vault's absolute path in the container — `apps/ignis-server/server/routes/vault.js:39-49`, `apps/ignis-server/server/cache/crawl.js:108-117`
- **info** A zip download skips symlinks — `apps/ignis-server/server/routes/fs.js:708-711`
- **medium** `forced-config.js` rewrites `.obsidian/app.json` and `.obsidian/appearance.json` with `JSON.stringify(config)` on one line each time Obsidian saves them — `packages/shim/src/guards/forced-config.js:97-111`, `packages/shim/src/guards/settings-window-guard.js:14-19`, `packages/shim/src/guards/native-menu-guard.js:41`
- **low** `workspaces.json` is rewritten on one line when a tab on a named workspace saves it — `packages/shim/src/workspace.js:23-44`
- **low** `workspace.<name>.json` is written on one line when a tab opens with `?load=preset` — `packages/shim/src/workspace.js:83`
- **low** `community-plugins.json` is rewritten on one line by the start-time migration when it lists an Ignis plugin — `apps/ignis-server/server/plugin-system/migrate-bridge.js:27`
- **info** The popout guard's write transforms keep two-space indent; read transforms that return one-line JSON reach only Obsidian's memory — `packages/shim/src/guards/popout-guard.js:59-70`, `packages/shim/src/guards/popout-guard.js:91-110`, `packages/shim/src/guards/forced-config.js:84-95`, `packages/shim/src/init.js:200-215`

### The proxy

- **medium** `proxyMode` defaults to `any`: the proxy relays any method, headers and body to any public http(s) host for any request that reaches the server — `apps/ignis-server/server/settings.js:15-18`, `apps/ignis-server/server/routes/proxy/index.js:40-80`, `apps/ignis-server/server/routes/proxy/index.js:92-139`
- **info** Private addresses are refused at connect time for every hop: IP literals are checked, and host names go through a `lookup` that refuses any private answer, so DNS rebinding does not get past it; the refused ranges are 0/8, 10/8, 127/8, 169.254/16, 172.16/12, 192.168/16, 100.64/10, IPv6 loopback, unspecified, link-local, unique-local, and IPv4 in IPv4-mapped and NAT64 form — `apps/ignis-server/server/routes/proxy/ssrf-guard.js:52-85`, `apps/ignis-server/server/routes/proxy/ssrf-guard.js:213-239`, `apps/ignis-server/server/routes/proxy/relay.js:109-117`, `apps/ignis-server/server/routes/proxy/relay.js:188-193`
- **info** On Docker Desktop this refuses `localhost`, `host.docker.internal` and the Docker network, unless `PROXY_ALLOW_PRIVATE_HOSTS` lists them — `apps/ignis-server/server/settings.js:75-77`, `apps/ignis-server/server/routes/proxy/ssrf-guard.js:155-160`
- **low** The private-range list leaves out 198.18/15, 192.0.0/24, the documentation ranges, multicast and 240/4, and IPv6 6to4 (`2002::/16`), Teredo and `fec0::/10` — `apps/ignis-server/server/routes/proxy/ssrf-guard.js:52-85`
- **low** In `allowlist` mode only the first URL's host is checked; redirects (up to 5) may lead to any public host — `apps/ignis-server/server/routes/proxy/index.js:63-77`, `apps/ignis-server/server/routes/proxy/relay.js:183-224`
- **info** Headers come only from the JSON body the page sends; the incoming request's own cookies are not forwarded; `Authorization` and `Cookie` are dropped on a cross-origin redirect; response headers, `set-cookie` included, are returned to the page — `apps/ignis-server/server/routes/proxy/index.js:93`, `apps/ignis-server/server/routes/proxy/index.js:133-139`, `apps/ignis-server/server/routes/proxy/relay.js:18`, `apps/ignis-server/server/routes/proxy/relay.js:210-215`, `apps/ignis-server/server/routes/proxy/relay.js:259-276`
- **info** `CONNECT` and protocol upgrades are refused; responses are capped at 50 MB and open streams at 64 — `apps/ignis-server/server/routes/proxy/index.js:99-101`, `apps/ignis-server/server/routes/proxy/relay.js:12`, `apps/ignis-server/server/routes/proxy/relay.js:137-145`, `apps/ignis-server/server/routes/proxy/index.js:15-18`

### Origin and the WebSocket

- **high** The server has no authentication of any kind: every route is mounted with no check, and the project's own architecture document says it must sit behind authentication when exposed — `apps/ignis-server/server/index.js:93-101`, `docs/ARCHITECTURE.md:120`
- **high** The server never reads the `Host` header, so a DNS-rebinding page that reaches its port is treated as same-origin and can use every route; a front proxy that routes only by its own host name closes this — `apps/ignis-server/server/index.js:46-132`
- **medium** `WS_ORIGINS` empty (the default) means no Origin check on `/ws`; any web page open in the browser can connect with a vault's name and receive its live file events (paths, sizes, times) and, after `subscribe-channel`, Headless Sync log lines; with `WS_ORIGINS` set, the `Origin` header must match an entry exactly — `packages/server-core/src/ws.js:5-8`, `packages/server-core/src/ws.js:136-144`, `packages/server-core/src/ws.js:173-179`, `packages/server-core/src/ws.js:193-196`, `apps/ignis-server/server/settings.js:21`, `apps/ignis-server/server/settings.js:71-73`, `apps/ignis-server/server/index.js:161-164`
- **info** The WebSocket only sends; no inbound message handler is registered by the server or its plugin — `packages/server-core/src/ws.js:182-226`
- **info** No CORS headers are sent (`cors` is a dependency but unused) and request bodies are parsed only as JSON, so a cross-site page cannot read responses or send a usable write without rebinding — `package.json:25`, `apps/ignis-server/server/body-limits.js:23-34`
- **medium** `POST /api/settings` takes any request: it can switch the proxy mode, the allowlist, the direct-fetch hosts and `trustedVaults`, and a trusted vault runs its community plugins — `apps/ignis-server/server/routes/settings.js:209-236`, `apps/ignis-server/server/cache/crawl.js:115`
- **medium** On a shared origin, the front web app and Obsidian (with its community plugins) share `localStorage`, cookies and every route; Obsidian keeps the account token in `localStorage`, which the Headless Sync plugin reads by scanning all keys — `apps/ignis-server/server/plugins/headless-sync/obsidian/src/auth.js:3-16`, `packages/services/src/vault-service.js:131-153`

### The container and its start script

- **high** See the two **high** findings under Network: the unpinned root `npm install -g` with scripts on, and the unchecked Obsidian download — `apps/ignis-server/scripts/entrypoint.sh:131-141`, `apps/ignis-server/scripts/entrypoint.sh:164-180`
- **medium** At every start, as root, the script runs `chown -R "$PUID:$PGID"` on `/app/obsidian-app`, `/app/data` and `/vaults`, walking every file in every vault; a failure is only a warning — `apps/ignis-server/scripts/entrypoint.sh:156-160`
- **info** Everything before the last line runs as root (user and group creation, the download, `asar extract`, `chown`, `npm install -g`); the server then runs as `PUID:PGID` (default 1000:1000) through `gosu`, which `exec`s, so Node is PID 1 and receives `SIGTERM` — `apps/ignis-server/scripts/entrypoint.sh:43-62`, `apps/ignis-server/scripts/entrypoint.sh:183`, `apps/ignis-server/Dockerfile:66-67`
- **info** `OBSIDIAN_VERSION` may raise the Obsidian version above the pin, which downloads that newer version, also unchecked — `apps/ignis-server/scripts/entrypoint.sh:70-78`
- **info** Server-side code execution: server plugins load only from the image's own `server/plugins/` folder, never from a vault; `child_process` runs only `ob` (argument arrays, no shell), `ob --version`, `npm root -g` and, on Windows only, `taskkill` — `apps/ignis-server/server/plugin-system/manager.js:29-30`, `apps/ignis-server/server/plugin-system/discovery.js:20-33`, `apps/ignis-server/server/obsidian-account/ob-cli.js:52-96`, `apps/ignis-server/server/plugins/headless-sync/sync-manager.js:83-89`
- **low** Values from the request body (remote vault name, region, encryption, device name, email, MFA code) go to `ob` as separate arguments; a value starting with `--` may be read by `ob` as a flag (not checked: `ob` is not in the repository) — `apps/ignis-server/server/plugins/headless-sync/sync-manager.js:160-182`, `apps/ignis-server/server/obsidian-account/ob-cli.js:174-179`
- **info** Browser-side `eval` and `new Function`: the first emulates Electron's `executeJavaScript`, the second runs a same-origin virtual plugin script after an origin check — `packages/shim/src/electron/remote/window.js:168`, `packages/shim/src/electron/remote/window.js:341`, `packages/shim/src/virtual-plugin-loader.js:90`, `packages/shim/src/virtual-plugin-loader.js:147`
- **info** `/app/data` is not a declared volume; without a mount its contents live in the container's writable layer and go with the container — `apps/ignis-server/Dockerfile:71-72`
- **info** The request log prints each request's method, status and first 80 characters of its URL, query (file paths, vault names) included, to the container log — `apps/ignis-server/server/index.js:52-76`

### What /app/data keeps

- **info** `server-settings.json`: proxy mode and lists, ignore rules, `trustedVaults`, tab title, cache sizes; written indented by two spaces through a temporary file and a rename — `apps/ignis-server/server/settings.js:7`, `apps/ignis-server/server/settings.js:153-168`
- **info** `plugin-config.json`: which vaults each server plugin is enabled for — `apps/ignis-server/server/plugin-system/manager.js:17`, `apps/ignis-server/server/plugin-system/config-store.js:13-16`
- **info** `plugins/headless-sync/ob-home/` is created at every start, whether or not Headless Sync is used — `apps/ignis-server/server/index.js:32-37`, `apps/ignis-server/server/obsidian-account/ob-cli.js:14-22`
- **medium** `plugins/headless-sync/auth-token.json`: the Obsidian account token, email and name (mode 0600), and a second copy of the token in `plugins/headless-sync/ob-home/.config/obsidian-headless/auth_token` (mode 0600); both are written only once the Headless Sync sign-in runs, and removed by its logout — `apps/ignis-server/server/plugins/headless-sync/auth.js:5-7`, `apps/ignis-server/server/plugins/headless-sync/auth.js:41-62`, `apps/ignis-server/server/plugins/headless-sync/auth.js:77-108`, `apps/ignis-server/server/obsidian-account/ob-cli.js:28-36`
- **low** `plugins/headless-sync/ob-home/login-*`: a scratch home with a fresh token during `ob login`, removed when the login settles; left behind if the process dies mid-login — `apps/ignis-server/server/obsidian-account/ob-cli.js:190-212`
- **info** `plugins/headless-sync/sync-states.json`: each synced vault's name, absolute path, remote vault id and name, device name, sync options and auto-start flag — `apps/ignis-server/server/plugins/headless-sync/sync-manager.js:96`, `apps/ignis-server/server/plugins/headless-sync/sync-manager.js:143-158`
- **info** What `ob` itself stores in `ob-home` (sync configuration, the vault encryption password or key) is not checked — `apps/ignis-server/server/plugins/headless-sync/sync-manager.js:177-187`
- **info** The Obsidian account password passes through server memory (the proxied sign-in, `ob login` on standard input) and is not written by Ignis — `apps/ignis-server/server/obsidian-account/signin.js:23-45`, `apps/ignis-server/server/obsidian-account/ob-cli.js:258-259`
- **info** The file tree and compressed bootstrap responses are cached in memory only — `apps/ignis-server/server/cache/state.js:1-23`

### The write queue on SIGTERM

- **info** `SIGTERM` and `SIGINT` run a shutdown that first awaits `flushAll()`, then stops the server plugins, then closes the HTTP server — `apps/ignis-server/server/index.js:205-223`
- **info** With the default `writeCoalesceMs` of 0 nothing is buffered: each write goes to disk before the response, so only writes in flight are at risk — `apps/ignis-server/server/settings.js:13`, `packages/server-core/src/write-coalescer.js:218-230`
- **medium** `flushAll()` waits at most 10 s; a write that fails during it is logged and dropped, with no retry — `packages/server-core/src/write-coalescer.js:10`, `packages/server-core/src/write-coalescer.js:350-386`
- **medium** The server keeps taking requests while it flushes, since it closes only afterwards; with `writeCoalesceMs` above 0, a write buffered after `flushAll()` took its snapshot is never flushed — `packages/server-core/src/write-coalescer.js:351`, `apps/ignis-server/server/index.js:208-214`
- **medium** Shutdown can outlast Docker's default stop timeout of 10 s (Docker's documented default, not re-checked here): up to 10 s of flush, up to 5 s per running `ob` process, then a 10 s timer, and an open WebSocket keeps `server.close()` from finishing, so the process ends by the timer's `exit(1)` or by Docker's `SIGKILL` — `apps/ignis-server/server/index.js:211-219`, `apps/ignis-server/server/plugins/headless-sync/sync-manager.js:16`, `apps/ignis-server/server/plugins/headless-sync/sync-manager.js:618-647`
- **medium** Writes are made in place (`writeFile`, `appendFile`) with no temporary file, rename or `fsync`, so a process killed mid-write leaves a truncated note — `packages/server-core/src/write-coalescer.js:89-94`, `apps/ignis-server/server/routes/fs.js:292-293`

### The lockfile

- **info** `package-lock.json` is lockfile version 3; every registry package resolves from `https://registry.npmjs.org/` with an `integrity` hash; the only entries without one are the seven `@ignis/*` workspace links — `package-lock.json:4`
- **info** Packages with install scripts: `esbuild` 0.20.2 (dev), `esbuild` 0.27.7 under `vite`, `esbuild` 0.28.1 under `astro` (both from the `apps/docs` workspace) and `fsevents` 2.3.3 (optional, macOS only); the Docker build runs `npm ci` with `--ignore-scripts`, so none of them runs in the image — `package-lock.json:5477`, `package-lock.json:11275`, `package-lock.json:4229`, `package-lock.json:5882`, `apps/ignis-server/Dockerfile:16`, `apps/ignis-server/Dockerfile:46`
- **low** The lockfile is stale: it still lists the workspaces `apps/ignis` and `packages/bridge-plugin`, marked extraneous, which this commit does not have — `package-lock.json:46`, `package-lock.json:11705`
- **low** The `apps/docs` workspace (Astro, Starlight, `sharp`) is in the lockfile as a production dependency, but its `package.json` is not copied into the Docker build; whether `npm ci --omit=dev` then installs its packages into the image or refuses is not checked — `package-lock.json:36`, `package-lock.json:9656`, `apps/ignis-server/Dockerfile:37-46`
- **info** No git or URL dependencies.
- **medium** `npm audit --package-lock-only --omit=dev` (npm 11.12.1, 2026-12-17) on the tag's lockfile reports 28 advisories: 4 critical, 12 high, 11 moderate, 1 low. Those in the running server's own dependencies are denial of service: `body-parser` (a trailing compressed body), `compression` (a leak on a closed response), `qs` (a comma-array `stringify`), `ws` (unbounded pong replies), and `glob`, `minimatch` and `archiver`'s chain. `proxy-addr`'s IP spoofing applies only when Express's `trust proxy` is set, and the server never sets it. The rest, among them every critical one but `proxy-addr` (`astro`, `vite`, `cross-spawn`), belong to the `apps/docs` site, the Svelte build and the build tools, none of which the image runs — `package-lock.json`, `apps/ignis-server/Dockerfile:46-58`. Our lockfile patch (below) leaves 13 moderate advisories, each fixed only in a new major version: `archiver` 8 (with `glob`, `minimatch` and `zip-stream`), `astro` 5 and Starlight (the docs site), `svelte` and `esbuild`.

### The Dockerfile's base image

- **medium** Both stages use `node:22.23.4-slim` by tag, not pinned by digest — `apps/ignis-server/Dockerfile:4`, `apps/ignis-server/Dockerfile:27`
- **info** At build time the image downloads: the base image (twice); npm packages from the registry for the build stage (`npm ci --ignore-scripts`, dev dependencies included) and the runtime stage (`npm ci --omit=dev --ignore-scripts`); and from Debian's apt mirrors, unpinned, `ca-certificates`, `curl` and `gosu` — `apps/ignis-server/Dockerfile:8-16`, `apps/ignis-server/Dockerfile:31-33`, `apps/ignis-server/Dockerfile:38-46`
- **info** The esbuild build itself fetches nothing — `build.js:36-61`
- **info** At container start it downloads Obsidian's `asar.gz` from GitHub and `obsidian-headless` from npm (see Network) — `apps/ignis-server/scripts/entrypoint.sh:133`, `apps/ignis-server/scripts/entrypoint.sh:167`
- **info** The Dockerfile has no `USER` line and no `HEALTHCHECK`; the drop to `PUID` happens in the start script — `apps/ignis-server/Dockerfile:27-74`
- **info** `.nvmrc` names Node 22.23.1 while the image uses 22.23.4 — `.nvmrc:1`, `apps/ignis-server/Dockerfile:4`

## Our patches

- **No update check.** The bridge's settings header no longer asks `api.github.com` for upstream's latest release; `packages/bridge/src/update-check.js` and its test are gone. Releases come in by the steps in `AGENTS.md`.
- **No runtime install of `obsidian-headless`.** The start script no longer runs `npm install -g obsidian-headless`. Headless Sync reports it is not installed.
- **Obsidian's download is checked.** The start script compares the download's SHA-256 with the line for its version in `apps/ignis-server/scripts/obsidian-sha256.txt`, and refuses a mismatch or a version with no line, including one `OBSIDIAN_VERSION` raises the pin to.
- **Settings files are written indented by two spaces**, as the desktop app writes them: `packages/shim/src/guards/forced-config.js` (`app.json`, `appearance.json`), `packages/shim/src/workspace.js` (`workspaces.json`, `workspace.<name>.json`) and `apps/ignis-server/server/plugin-system/migrate-bridge.js` (`community-plugins.json`).
- **A path that is not a string is refused.** `resolveVaultPath` in `packages/server-core/src/path-utils.js` returns no path for it, so the route answers 403 instead of the process ending.
- **The vaults keep their owners.** The start script no longer runs `chown -R` on `/vaults`; it runs with `PUID`/`PGID` set to the vaults' owner.
- **The base image is pinned by digest**, `node:22.23.4-slim@sha256:5ec23b7c…3d96d`, in both stages of `apps/ignis-server/Dockerfile`.
- **An access secret.** With `IGNIS_ACCESS_TOKEN` set, `apps/ignis-server/server/access-token.js` refuses, with `401` and no body, every request whose `X-Ignis-Access-Token` header doesn't hold that value, as the first middleware in `apps/ignis-server/server/index.js`, and every WebSocket upgrade, through `verifyClient` in `packages/server-core/src/ws.js`, before the handshake. The comparison takes constant time. Unset or empty, the server answers as upstream does. A DNS-rebinding page that reaches the port has no way to learn the secret, which only the app in front of Ignis holds.
- **A tab's workspace keeps the mobile layout in a file of its own.** With `?workspace=<name>`, `packages/shim/src/workspace.js` sends `.obsidian/workspace-mobile.json`, which the mobile layout of a tab under 600 px wide writes, to `.obsidian/workspace-mobile.<name>.json`, as upstream sends `workspace.json` to `workspace.<name>.json`, so the tab leaves the Obsidian mobile app's layout on the same vault alone.
- **Obsidian has an `electronWindow`.** `installElectronWindow` in `packages/shim/src/globals/window.js` sets `window.electronWindow` to the window shim, which Obsidian's desktop layout calls when it focuses a leaf while the page lacks focus, as a framed page does as it loads; without it the load ends in "Cannot read properties of undefined (reading 'isMinimized')".
- **Obsidian's window has no frame element.** `installNoFrameElement` in `packages/shim/src/globals/window.js` makes `window.frameElement` read null. Obsidian places a menu by walking up `frameElement`, reading each element's `win`, which only its own documents' elements have; in a page framed by another of the same origin it reached the outer page's frame and every menu (a file's context menu, a view's More options) failed with "Cannot read properties of undefined (reading 'frameElement')".
- **The lockfile takes the fixed versions** `npm audit fix` picks within each package's declared range, so no high or critical advisory is left: among the running server's, `body-parser` 1.20.9, `compression` 1.8.2, `qs` 6.16.2, `ws` 8.23.1 and `proxy-addr` 2.0.8. The 13 moderate ones left are listed under The lockfile.

Not patched: writes stay in place (no temporary file and rename), as upstream and the desktop app write them.
