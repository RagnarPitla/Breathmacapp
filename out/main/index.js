"use strict";
const electron = require("electron");
const path = require("path");
const http = require("http");
const promises = require("fs/promises");
const url = require("url");
const IPC = {
  LOAD_VIDEO: "load-video",
  TRANSFORM_UPDATE: "transform-update",
  PLAYBACK_COMMAND: "playback-command",
  PLAYBACK_STATE: "playback-state",
  PLAYER_READY: "player-ready",
  GET_DISPLAYS: "get-displays",
  MOVE_TO_DISPLAY: "move-to-display",
  SHOW_LOGO: "show-logo",
  OPEN_LOCAL_FILE: "open-local-file",
  PLAY_LOCAL_FILE: "play-local-file",
  VIDEO_FIT_MODE: "video-fit-mode",
  LOOP_SETTINGS: "loop-settings",
  BROWSE_FOLDER: "browse-folder",
  SCAN_FOLDER: "scan-folder",
  VOLUME_CHANGE: "volume-change",
  SET_ALWAYS_ON_TOP: "set-always-on-top",
  SCREEN_OFF: "screen-off"
};
const MEDIA_EXTENSIONS = /* @__PURE__ */ new Set([
  // Video
  ".mp4",
  ".webm",
  ".mov",
  ".mkv",
  ".avi",
  ".m4v",
  ".m4p",
  ".mpg",
  ".mpeg",
  ".wmv",
  ".flv",
  // Image
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".bmp",
  ".webp",
  ".tiff",
  ".tif",
  ".svg"
]);
function registerIpcHandlers(controlWindow2, displayWindow2) {
  const sendToDisplay = (channel, ...args) => {
    if (!displayWindow2.isDestroyed()) {
      displayWindow2.webContents.send(channel, ...args);
    }
  };
  const sendToControl = (channel, ...args) => {
    if (!controlWindow2.isDestroyed()) {
      controlWindow2.webContents.send(channel, ...args);
    }
  };
  const raiseDisplay = () => {
    if (!displayWindow2.isDestroyed()) {
      displayWindow2.moveTop();
    }
  };
  electron.ipcMain.on(IPC.LOAD_VIDEO, (_event, videoId) => {
    sendToDisplay(IPC.LOAD_VIDEO, videoId);
    raiseDisplay();
  });
  electron.ipcMain.on(IPC.TRANSFORM_UPDATE, (_event, transform) => {
    sendToDisplay(IPC.TRANSFORM_UPDATE, transform);
  });
  electron.ipcMain.on(IPC.PLAYBACK_COMMAND, (_event, command) => {
    sendToDisplay(IPC.PLAYBACK_COMMAND, command);
  });
  electron.ipcMain.on(IPC.SHOW_LOGO, (_event, visible) => {
    sendToDisplay(IPC.SHOW_LOGO, visible);
    if (visible) raiseDisplay();
  });
  electron.ipcMain.on(IPC.PLAYBACK_STATE, (_event, state) => {
    sendToControl(IPC.PLAYBACK_STATE, state);
  });
  electron.ipcMain.on(IPC.PLAYER_READY, () => {
    sendToControl(IPC.PLAYER_READY);
  });
  electron.ipcMain.handle(IPC.GET_DISPLAYS, () => {
    const allDisplays = electron.screen.getAllDisplays();
    const primary = electron.screen.getPrimaryDisplay();
    return allDisplays.map((d, i) => ({
      id: d.id,
      label: `Display ${i + 1}${d.id === primary.id ? " (Primary)" : ""} — ${d.bounds.width}×${d.bounds.height}`,
      bounds: d.bounds
    }));
  });
  electron.ipcMain.on(IPC.MOVE_TO_DISPLAY, (_event, displayId) => {
    if (displayWindow2.isDestroyed()) return;
    const allDisplays = electron.screen.getAllDisplays();
    const target = allDisplays.find((d) => d.id === displayId);
    if (target) {
      displayWindow2.setFullScreen(false);
      displayWindow2.setBounds(target.bounds);
      displayWindow2.setFullScreen(true);
    }
  });
  electron.ipcMain.handle(IPC.OPEN_LOCAL_FILE, async () => {
    if (controlWindow2.isDestroyed()) return null;
    const result = await electron.dialog.showOpenDialog(controlWindow2, {
      title: "Open Media File",
      filters: [
        { name: "Media Files", extensions: ["mp4", "webm", "mov", "mkv", "avi", "m4v", "mpg", "mpeg", "wmv", "flv", "jpg", "jpeg", "png", "gif", "bmp", "webp"] }
      ],
      properties: ["openFile"]
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    return url.pathToFileURL(result.filePaths[0]).href.replace("file:", "local-media:");
  });
  electron.ipcMain.on(IPC.PLAY_LOCAL_FILE, (_event, fileUrl) => {
    sendToDisplay(IPC.PLAY_LOCAL_FILE, fileUrl);
    raiseDisplay();
  });
  electron.ipcMain.on(IPC.VIDEO_FIT_MODE, (_event, mode) => {
    sendToDisplay(IPC.VIDEO_FIT_MODE, mode);
  });
  electron.ipcMain.on(IPC.LOOP_SETTINGS, (_event, settings) => {
    sendToDisplay(IPC.LOOP_SETTINGS, settings);
  });
  electron.ipcMain.on(IPC.VOLUME_CHANGE, (_event, volume) => {
    sendToDisplay(IPC.VOLUME_CHANGE, volume);
  });
  electron.ipcMain.on(IPC.SET_ALWAYS_ON_TOP, (_event, enabled) => {
    if (!controlWindow2.isDestroyed()) {
      controlWindow2.setAlwaysOnTop(enabled);
    }
  });
  electron.ipcMain.on(IPC.SCREEN_OFF, (_event, off) => {
    sendToDisplay(IPC.SCREEN_OFF, off);
  });
  electron.ipcMain.handle(IPC.BROWSE_FOLDER, async () => {
    if (controlWindow2.isDestroyed()) return null;
    const result = await electron.dialog.showOpenDialog(controlWindow2, {
      title: "Select Media Folder",
      properties: ["openDirectory"]
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    return result.filePaths[0];
  });
  electron.ipcMain.handle(IPC.SCAN_FOLDER, async (_event, folderPath) => {
    const files = [];
    try {
      const entries = await promises.readdir(folderPath);
      for (const entry of entries) {
        const ext = path.extname(entry).toLowerCase();
        if (!MEDIA_EXTENSIONS.has(ext)) continue;
        const fullPath = path.join(folderPath, entry);
        const info = await promises.stat(fullPath);
        if (info.isFile()) {
          files.push({
            name: entry,
            path: fullPath,
            fileUrl: url.pathToFileURL(fullPath).href.replace("file:", "local-media:"),
            size: info.size
          });
        }
      }
    } catch {
    }
    return files.sort((a, b) => a.name.localeCompare(b.name));
  });
}
electron.protocol.registerSchemesAsPrivileged([
  {
    scheme: "local-media",
    privileges: {
      standard: true,
      secure: true,
      stream: true,
      bypassCSP: true,
      supportFetchAPI: true
    }
  }
]);
let controlWindow = null;
let displayWindow = null;
let localServer = null;
const MIME_TYPES = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".mp4": "video/mp4",
  ".webm": "video/webm"
};
function startLocalServer(rendererDir) {
  return new Promise((resolve, reject) => {
    localServer = http.createServer(async (req, res) => {
      try {
        let urlPath = req.url || "/";
        urlPath = urlPath.split("?")[0];
        if (urlPath === "/" || urlPath === "") urlPath = "/display/index.html";
        const filePath = path.join(rendererDir, urlPath);
        if (!filePath.startsWith(rendererDir)) {
          res.writeHead(403);
          res.end("Forbidden");
          return;
        }
        try {
          await promises.stat(filePath);
        } catch {
          res.writeHead(404);
          res.end("Not Found");
          return;
        }
        const ext = "." + filePath.split(".").pop();
        const contentType = MIME_TYPES[ext] || "application/octet-stream";
        const content = await promises.readFile(filePath);
        res.writeHead(200, { "Content-Type": contentType });
        res.end(content);
      } catch (e) {
        console.error("[local-server] Error:", e);
        res.writeHead(500);
        res.end("Internal Server Error");
      }
    });
    localServer.listen(0, "127.0.0.1", () => {
      const addr = localServer.address();
      if (typeof addr === "object" && addr) {
        console.log(`[local-server] Display server running at http://127.0.0.1:${addr.port}`);
        resolve(addr.port);
      } else {
        reject(new Error("Failed to get server address"));
      }
    });
    localServer.on("error", reject);
  });
}
async function createWindows() {
  controlWindow = new electron.BrowserWindow({
    width: 1120,
    height: 850,
    title: "BreathYogaApp",
    webPreferences: {
      preload: path.join(__dirname, "../preload/control.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webviewTag: true
    }
  });
  displayWindow = new electron.BrowserWindow({
    width: 2880,
    height: 960,
    frame: false,
    resizable: true,
    backgroundColor: "#000000",
    webPreferences: {
      preload: path.join(__dirname, "../preload/display.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: false,
      webviewTag: true
    }
  });
  const chromeUA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  displayWindow.webContents.setUserAgent(chromeUA);
  displayWindow.setIgnoreMouseEvents(true);
  controlWindow.setAlwaysOnTop(true);
  const displays = electron.screen.getAllDisplays();
  const primaryDisplay = electron.screen.getPrimaryDisplay();
  const externalDisplay = displays.find(
    (d) => d.id !== primaryDisplay.id
  );
  if (externalDisplay) {
    displayWindow.setBounds(externalDisplay.bounds);
  } else {
    displayWindow.setBounds(primaryDisplay.bounds);
  }
  displayWindow.setFullScreen(true);
  registerIpcHandlers(controlWindow, displayWindow);
  if (!electron.app.isPackaged && process.env["ELECTRON_RENDERER_URL"]) {
    controlWindow.loadURL(`${process.env["ELECTRON_RENDERER_URL"]}/control/`);
    displayWindow.loadURL(`${process.env["ELECTRON_RENDERER_URL"]}/display/`);
    displayWindow.webContents.openDevTools({ mode: "detach" });
  } else {
    controlWindow.loadFile(path.join(__dirname, "../renderer/control/index.html"));
    try {
      const rendererDir = path.join(__dirname, "../renderer");
      const port = await startLocalServer(rendererDir);
      displayWindow.loadURL(`http://127.0.0.1:${port}/`);
      console.log(`[display] Loading from http://127.0.0.1:${port}/`);
    } catch (e) {
      console.error("[display] Local server failed, falling back to file://", e);
      displayWindow.loadFile(path.join(__dirname, "../renderer/display/index.html"));
    }
  }
  controlWindow.on("closed", () => {
    controlWindow = null;
    if (displayWindow && !displayWindow.isDestroyed()) {
      displayWindow.close();
    }
    displayWindow = null;
  });
  displayWindow.on("closed", () => {
    displayWindow = null;
    if (controlWindow && !controlWindow.isDestroyed()) {
      controlWindow.close();
    }
    controlWindow = null;
  });
}
electron.app.whenReady().then(async () => {
  electron.protocol.handle("local-media", (request) => {
    const url2 = new URL(request.url);
    const fullPath = url2.hostname ? "/" + url2.hostname + url2.pathname : url2.pathname;
    const fileUrl = "file://" + fullPath;
    console.log("[local-media] request:", request.url);
    console.log("[local-media] resolved:", fileUrl);
    return electron.net.fetch(fileUrl);
  });
  electron.app.on("web-contents-created", (_event, contents) => {
    if (contents.getType() === "webview") {
      contents.setWindowOpenHandler(({ url: url2 }) => {
        return {
          action: "allow",
          overrideBrowserWindowOptions: {
            width: 600,
            height: 700,
            autoHideMenuBar: true,
            webPreferences: {
              partition: "persist:youtube",
              contextIsolation: true,
              nodeIntegration: false
            }
          }
        };
      });
    }
  });
  await createWindows();
  electron.app.on("activate", async () => {
    if (electron.BrowserWindow.getAllWindows().length === 0) {
      await createWindows();
    }
  });
});
electron.app.on("window-all-closed", () => {
  if (localServer) {
    localServer.close();
    localServer = null;
  }
  electron.app.quit();
});
