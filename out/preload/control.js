"use strict";
const electron = require("electron");
const url = require("url");
const ipcChannels = require("./chunks/ipc-channels-BFV_XOC-.js");
const controlAPI = {
  sendLoadVideo: (videoId) => {
    electron.ipcRenderer.send(ipcChannels.IPC.LOAD_VIDEO, videoId);
  },
  sendTransform: (transform) => {
    electron.ipcRenderer.send(ipcChannels.IPC.TRANSFORM_UPDATE, transform);
  },
  sendPlaybackCommand: (command) => {
    electron.ipcRenderer.send(ipcChannels.IPC.PLAYBACK_COMMAND, command);
  },
  onPlaybackState: (callback) => {
    const handler = (_event, state) => callback(state);
    electron.ipcRenderer.on(ipcChannels.IPC.PLAYBACK_STATE, handler);
    return () => electron.ipcRenderer.removeListener(ipcChannels.IPC.PLAYBACK_STATE, handler);
  },
  onPlayerReady: (callback) => {
    const handler = () => callback();
    electron.ipcRenderer.on(ipcChannels.IPC.PLAYER_READY, handler);
    return () => electron.ipcRenderer.removeListener(ipcChannels.IPC.PLAYER_READY, handler);
  },
  getDisplays: () => {
    return electron.ipcRenderer.invoke(ipcChannels.IPC.GET_DISPLAYS);
  },
  moveToDisplay: (displayId) => {
    electron.ipcRenderer.send(ipcChannels.IPC.MOVE_TO_DISPLAY, displayId);
  },
  sendShowLogo: (visible) => {
    electron.ipcRenderer.send(ipcChannels.IPC.SHOW_LOGO, visible);
  },
  openLocalFile: () => {
    return electron.ipcRenderer.invoke(ipcChannels.IPC.OPEN_LOCAL_FILE);
  },
  sendPlayLocalFile: (fileUrl) => {
    electron.ipcRenderer.send(ipcChannels.IPC.PLAY_LOCAL_FILE, fileUrl);
  },
  sendVideoFitMode: (mode) => {
    electron.ipcRenderer.send(ipcChannels.IPC.VIDEO_FIT_MODE, mode);
  },
  sendLoopSettings: (settings) => {
    electron.ipcRenderer.send(ipcChannels.IPC.LOOP_SETTINGS, settings);
  },
  sendVolume: (volume) => {
    electron.ipcRenderer.send(ipcChannels.IPC.VOLUME_CHANGE, volume);
  },
  setAlwaysOnTop: (enabled) => {
    electron.ipcRenderer.send(ipcChannels.IPC.SET_ALWAYS_ON_TOP, enabled);
  },
  browseFolder: () => {
    return electron.ipcRenderer.invoke(ipcChannels.IPC.BROWSE_FOLDER);
  },
  scanFolder: (folderPath) => {
    return electron.ipcRenderer.invoke(ipcChannels.IPC.SCAN_FOLDER, folderPath);
  },
  pathToMediaUrl: (filePath) => {
    return url.pathToFileURL(filePath).href.replace("file:", "local-media:");
  },
  sendScreenOff: (off) => {
    electron.ipcRenderer.send(ipcChannels.IPC.SCREEN_OFF, off);
  }
};
electron.contextBridge.exposeInMainWorld("controlAPI", controlAPI);
