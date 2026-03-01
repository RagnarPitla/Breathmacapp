import { useEffect, useRef, useCallback, useState } from 'react'
import type { PlaybackCommand, PlaybackState, LoopSettings, VideoFitMode } from '../../../shared/types'

declare global {
  interface Window {
    displayAPI: {
      onLoadVideo: (cb: (videoId: string) => void) => () => void
      onPlaybackCommand: (cb: (cmd: PlaybackCommand) => void) => () => void
      onTransformUpdate: (cb: (t: { scale: number; translateX: number; translateY: number }) => void) => () => void
      sendPlaybackState: (state: PlaybackState) => void
      sendPlayerReady: () => void
      onShowLogo: (cb: (visible: boolean) => void) => () => void
      onPlayLocalFile: (cb: (fileUrl: string) => void) => () => void
      onVideoFitMode: (cb: (mode: string) => void) => () => void
      onLoopSettings: (cb: (settings: LoopSettings) => void) => () => void
      onVolumeChange: (cb: (volume: number) => void) => () => void
      onScreenOff: (cb: (off: boolean) => void) => () => void
    }
  }
}

/**
 * CSS injected into the YouTube webview to hide all UI and make the video
 * player fill the entire viewport.
 */
const YT_HIDE_CSS = `
ytd-app #masthead-container,
ytd-watch-flexy #secondary,
ytd-watch-flexy #below,
ytd-watch-flexy #related,
ytd-watch-flexy #info,
ytd-watch-flexy #meta,
ytd-watch-flexy #merch-shelf,
ytd-watch-flexy #comments,
ytd-watch-flexy #chat,
#guide, tp-yt-app-drawer,
ytd-miniplayer,
.ytd-popup-container,
ytd-consent-bump-v2-lightbox,
#movie_player .ytp-chrome-top,
#movie_player .ytp-chrome-bottom,
#movie_player .ytp-gradient-top,
#movie_player .ytp-gradient-bottom,
#movie_player .ytp-pause-overlay,
.ytp-watermark,
.ytp-ce-element,
.ytp-cards-button,
.ytp-endscreen-content,
.ytp-show-cards-title,
.iv-branding,
.ytp-paid-content-overlay,
tp-yt-iron-overlay-backdrop,
ytd-enforcement-message-view-model,
#chat-container {
  display: none !important;
  visibility: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
}
html, body {
  margin: 0 !important;
  padding: 0 !important;
  overflow: hidden !important;
  background: #000 !important;
}
ytd-app { background: #000 !important; }
#player-theater-container,
#player-wide-container,
#player-container,
#player-container-outer,
#player-container-inner,
#movie_player,
.html5-video-player,
.html5-video-container,
video {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  max-width: 100vw !important;
  max-height: 100vh !important;
  z-index: 9999 !important;
}
video { object-fit: contain !important; }
`

const YT_INIT_JS = `
(function(){
  function tryPlay(){
    var v=document.querySelector('video');
    if(v){v.play().catch(function(){});}
    else{setTimeout(tryPlay,400);}
  }
  tryPlay();
  setInterval(function(){
    var s=document.querySelector('.ytp-ad-skip-button,.ytp-ad-skip-button-modern,.ytp-skip-ad-button');
    if(s)s.click();
    var o=document.querySelector('.ytp-ad-overlay-close-button');
    if(o)o.click();
  },800);
})();
`

/**
 * Drives a <webview>-based YouTube player.
 *
 * Using a webview instead of the IFrame API:
 * - Shares the persist:youtube session so the user's Google login works
 * - Can play videos whose owners disabled embedding (errors 101/150)
 */
export function useYouTubePlayer(
  webviewRef: React.RefObject<Electron.WebviewTag | null>,
  active: boolean,
  fitMode: VideoFitMode = 'contain'
) {
  const activeRef = useRef(active)
  activeRef.current = active

  const loopRef = useRef<LoopSettings>({ mode: 'off', count: 1 })
  const loopCounterRef = useRef(0)
  const pollRef = useRef<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const readySentRef = useRef(false)

  // ── helpers ──
  const exec = useCallback((js: string) => {
    const wv = webviewRef.current
    if (!wv) return
    try { wv.executeJavaScript(js).catch(() => {}) } catch { /* not ready */ }
  }, [webviewRef])

  const markReady = useCallback(() => {
    if (!readySentRef.current) {
      readySentRef.current = true
      window.displayAPI.sendPlayerReady()
    }
  }, [])

  // ── poll playback state ──
  const startPolling = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current)
    pollRef.current = window.setInterval(async () => {
      if (!activeRef.current) return
      const wv = webviewRef.current
      if (!wv) return
      try {
        const state: PlaybackState | null = await wv.executeJavaScript(`
          (function(){
            var v=document.querySelector('video');
            if(!v)return null;
            return{currentTime:v.currentTime,duration:v.duration||0,isPlaying:!v.paused};
          })()
        `)
        if (state) {
          window.displayAPI.sendPlaybackState(state)
          // loop handling at end of video
          if (
            state.currentTime > 0 &&
            state.duration > 0 &&
            Math.abs(state.currentTime - state.duration) < 0.5 &&
            !state.isPlaying
          ) {
            const loop = loopRef.current
            if (loop.mode === 'infinite') {
              exec('var v=document.querySelector("video");if(v){v.currentTime=0;v.play();}')
            } else if (loop.mode === 'count') {
              loopCounterRef.current++
              if (loopCounterRef.current < loop.count) {
                exec('var v=document.querySelector("video");if(v){v.currentTime=0;v.play();}')
              }
            }
          }
        }
      } catch { /* webview navigating */ }
    }, 250)
  }, [webviewRef, exec])

  // ── pause when local file becomes active ──
  useEffect(() => {
    if (!active) exec('var v=document.querySelector("video");if(v)v.pause();')
  }, [active, exec])

  // ── update object-fit when fitMode changes ──
  useEffect(() => {
    const wv = webviewRef.current
    if (!wv) return
    const objectFit = fitMode === 'cover' ? 'cover' : 'contain'
    wv.insertCSS(`video { object-fit: ${objectFit} !important; }`).catch(() => {})
  }, [fitMode, webviewRef])

  // ── webview lifecycle (dom-ready → inject CSS/JS) ──
  useEffect(() => {
    const wv = webviewRef.current
    if (!wv) return

    const onDomReady = () => {
      wv.insertCSS(YT_HIDE_CSS).catch(() => {})
      wv.executeJavaScript(YT_INIT_JS).catch(() => {})
      markReady()
      startPolling()
    }

    // Re-inject on every navigation (e.g. new video loaded)
    const onDidNav = () => {
      wv.insertCSS(YT_HIDE_CSS).catch(() => {})
      wv.executeJavaScript(YT_INIT_JS).catch(() => {})
    }

    wv.addEventListener('dom-ready', onDomReady)
    wv.addEventListener('did-navigate-in-page', onDidNav)

    const readyTimeout = window.setTimeout(markReady, 5000)

    return () => {
      clearTimeout(readyTimeout)
      wv.removeEventListener('dom-ready', onDomReady)
      wv.removeEventListener('did-navigate-in-page', onDidNav)
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [webviewRef, markReady, startPolling])

  // ── IPC listeners ──
  useEffect(() => {
    const wv = webviewRef.current

    const unsubVideo = window.displayAPI.onLoadVideo((videoId: string) => {
      loopCounterRef.current = 0
      setError(null)
      if (wv) wv.loadURL(`https://www.youtube.com/watch?v=${videoId}`)
    })

    const unsubPlayback = window.displayAPI.onPlaybackCommand((cmd: PlaybackCommand) => {
      if (!activeRef.current) return
      switch (cmd.type) {
        case 'play':
          exec('document.querySelector("video")?.play()'); break
        case 'pause':
          exec('document.querySelector("video")?.pause()'); break
        case 'seek':
          exec(`(function(){var v=document.querySelector("video");if(v)v.currentTime=${cmd.time};})()`)
          break
        case 'seekRelative':
          exec(`(function(){var v=document.querySelector("video");if(v)v.currentTime+=${cmd.delta};})()`)
          break
      }
    })

    const unsubLoop = window.displayAPI.onLoopSettings((s) => {
      loopRef.current = s
      loopCounterRef.current = 0
    })

    const unsubVolume = window.displayAPI.onVolumeChange((volume: number) => {
      if (volume === 0) {
        exec('(function(){var v=document.querySelector("video");if(v)v.muted=true;})()')
      } else {
        exec(`(function(){var v=document.querySelector("video");if(v){v.muted=false;v.volume=${volume / 100};}})()`)
      }
    })

    return () => { unsubVideo(); unsubPlayback(); unsubLoop(); unsubVolume() }
  }, [webviewRef, exec])

  return { error }
}
