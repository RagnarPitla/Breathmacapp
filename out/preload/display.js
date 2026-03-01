"use strict";
const electron = require("electron");
const ipcChannels = require("./chunks/ipc-channels-BFV_XOC-.js");
const displayAPI = {
  onLoadVideo: (callback) => {
    const handler = (_event, videoId) => callback(videoId);
    electron.ipcRenderer.on(ipcChannels.IPC.LOAD_VIDEO, handler);
    return () => electron.ipcRenderer.removeListener(ipcChannels.IPC.LOAD_VIDEO, handler);
  },
  onTransformUpdate: (callback) => {
    const handler = (_event, transform) => callback(transform);
    electron.ipcRenderer.on(ipcChannels.IPC.TRANSFORM_UPDATE, handler);
    return () => electron.ipcRenderer.removeListener(ipcChannels.IPC.TRANSFORM_UPDATE, handler);
  },
  onPlaybackCommand: (callback) => {
    const handler = (_event, command) => callback(command);
    electron.ipcRenderer.on(ipcChannels.IPC.PLAYBACK_COMMAND, handler);
    return () => electron.ipcRenderer.removeListener(ipcChannels.IPC.PLAYBACK_COMMAND, handler);
  },
  sendPlaybackState: (state) => {
    electron.ipcRenderer.send(ipcChannels.IPC.PLAYBACK_STATE, state);
  },
  sendPlayerReady: () => {
    electron.ipcRenderer.send(ipcChannels.IPC.PLAYER_READY);
  },
  onShowLogo: (callback) => {
    const handler = (_event, visible) => callback(visible);
    electron.ipcRenderer.on(ipcChannels.IPC.SHOW_LOGO, handler);
    return () => electron.ipcRenderer.removeListener(ipcChannels.IPC.SHOW_LOGO, handler);
  },
  onPlayLocalFile: (callback) => {
    const handler = (_event, fileUrl) => callback(fileUrl);
    electron.ipcRenderer.on(ipcChannels.IPC.PLAY_LOCAL_FILE, handler);
    return () => electron.ipcRenderer.removeListener(ipcChannels.IPC.PLAY_LOCAL_FILE, handler);
  },
  onVideoFitMode: (callback) => {
    const handler = (_event, mode) => callback(mode);
    electron.ipcRenderer.on(ipcChannels.IPC.VIDEO_FIT_MODE, handler);
    return () => electron.ipcRenderer.removeListener(ipcChannels.IPC.VIDEO_FIT_MODE, handler);
  },
  onLoopSettings: (callback) => {
    const handler = (_event, settings) => callback(settings);
    electron.ipcRenderer.on(ipcChannels.IPC.LOOP_SETTINGS, handler);
    return () => electron.ipcRenderer.removeListener(ipcChannels.IPC.LOOP_SETTINGS, handler);
  },
  onVolumeChange: (callback) => {
    const handler = (_event, volume) => callback(volume);
    electron.ipcRenderer.on(ipcChannels.IPC.VOLUME_CHANGE, handler);
    return () => electron.ipcRenderer.removeListener(ipcChannels.IPC.VOLUME_CHANGE, handler);
  },
  onScreenOff: (callback) => {
    const handler = (_event, off) => callback(off);
    electron.ipcRenderer.on(ipcChannels.IPC.SCREEN_OFF, handler);
    return () => electron.ipcRenderer.removeListener(ipcChannels.IPC.SCREEN_OFF, handler);
  }
};
electron.contextBridge.exposeInMainWorld("displayAPI", displayAPI);
