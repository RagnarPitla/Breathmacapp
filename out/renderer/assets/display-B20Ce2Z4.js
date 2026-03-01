import { r as reactExports, j as jsxRuntimeExports, R as ReactDOM, a as React } from "./client-BnxsFMM2.js";
const YT_ERROR_MESSAGES = {
  2: "Invalid video ID",
  5: "This video cannot be played in an embedded player",
  100: "Video not found or has been removed",
  101: "Video owner does not allow embedded playback",
  150: "Video owner does not allow embedded playback"
};
function useYouTubePlayer(containerId, active) {
  const playerRef = reactExports.useRef(null);
  const pollIntervalRef = reactExports.useRef(null);
  const activeRef = reactExports.useRef(active);
  activeRef.current = active;
  const loopRef = reactExports.useRef({ mode: "off", count: 1 });
  const loopCounterRef = reactExports.useRef(0);
  const [error, setError] = reactExports.useState(null);
  const sendState = reactExports.useCallback(() => {
    if (!activeRef.current) return;
    const player = playerRef.current;
    if (!player || typeof player.getCurrentTime !== "function") return;
    try {
      const state = {
        currentTime: player.getCurrentTime(),
        duration: player.getDuration() || 0,
        isPlaying: player.getPlayerState() === YT.PlayerState.PLAYING
      };
      window.displayAPI.sendPlaybackState(state);
    } catch {
    }
  }, []);
  reactExports.useEffect(() => {
    if (!active && playerRef.current && typeof playerRef.current.pauseVideo === "function") {
      playerRef.current.pauseVideo();
    }
  }, [active]);
  reactExports.useEffect(() => {
    let apiReady = false;
    let readySent = false;
    const markReady = () => {
      if (!readySent) {
        readySent = true;
        window.displayAPI.sendPlayerReady();
      }
    };
    const initPlayer = (videoId) => {
      if (playerRef.current) {
        playerRef.current.destroy();
      }
      playerRef.current = new YT.Player(containerId, {
        width: "3840",
        height: "2160",
        videoId: videoId || void 0,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3,
          playsinline: 1
        },
        events: {
          onReady: () => {
            markReady();
            if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
            pollIntervalRef.current = window.setInterval(sendState, 250);
          },
          onError: (event) => {
            markReady();
            const msg = YT_ERROR_MESSAGES[event.data] || `YouTube error ${event.data}`;
            setError(msg);
          },
          onStateChange: (event) => {
            sendState();
            if (event.data === YT.PlayerState.ENDED && activeRef.current) {
              const loop = loopRef.current;
              if (loop.mode === "infinite") {
                playerRef.current?.seekTo(0, true);
                playerRef.current?.playVideo();
              } else if (loop.mode === "count") {
                loopCounterRef.current++;
                if (loopCounterRef.current < loop.count) {
                  playerRef.current?.seekTo(0, true);
                  playerRef.current?.playVideo();
                }
              }
            }
          }
        }
      });
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
    const readyTimeout = window.setTimeout(markReady, 5e3);
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(readyTimeout);
      apiReady = true;
      markReady();
    };
    const unsubVideo = window.displayAPI.onLoadVideo((videoId) => {
      loopCounterRef.current = 0;
      setError(null);
      if (apiReady && playerRef.current && typeof playerRef.current.loadVideoById === "function") {
        playerRef.current.loadVideoById(videoId);
      } else if (apiReady) {
        initPlayer(videoId);
      }
    });
    const unsubLoop = window.displayAPI.onLoopSettings((settings) => {
      loopRef.current = settings;
      loopCounterRef.current = 0;
    });
    const unsubVolume = window.displayAPI.onVolumeChange((volume) => {
      const player = playerRef.current;
      if (!player || typeof player.setVolume !== "function") return;
      if (volume === 0) {
        player.mute();
      } else {
        player.unMute();
        player.setVolume(volume);
      }
    });
    const unsubPlayback = window.displayAPI.onPlaybackCommand((cmd) => {
      if (!activeRef.current) return;
      const player = playerRef.current;
      if (!player) return;
      switch (cmd.type) {
        case "play":
          player.playVideo();
          break;
        case "pause":
          player.pauseVideo();
          break;
        case "seek":
          player.seekTo(cmd.time, true);
          break;
        case "seekRelative":
          player.seekTo(player.getCurrentTime() + cmd.delta, true);
          break;
      }
    });
    return () => {
      clearTimeout(readyTimeout);
      unsubVideo();
      unsubPlayback();
      unsubLoop();
      unsubVolume();
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      if (playerRef.current) playerRef.current.destroy();
    };
  }, [containerId, sendState]);
  return { error };
}
function YouTubePlayer({ active = true }) {
  const { error } = useYouTubePlayer("yt-player", active);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { id: "yt-player" }),
    error && active && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(0, 0, 0, 0.85)",
          zIndex: 2
        },
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { fontSize: "48px", marginBottom: "16px" }, children: "⚠️" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { style: { color: "#fff", fontSize: "28px", fontWeight: 600, marginBottom: "8px" }, children: "Video Unavailable" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { style: { color: "#aaa", fontSize: "18px", maxWidth: "600px", textAlign: "center" }, children: error })
        ]
      }
    )
  ] });
}
const IMAGE_EXTENSIONS = /* @__PURE__ */ new Set([".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp", ".tiff", ".tif", ".svg"]);
function isImageUrl(url) {
  try {
    const pathname = new URL(url).pathname;
    const ext = "." + pathname.split(".").pop()?.toLowerCase();
    return IMAGE_EXTENSIONS.has(ext);
  } catch {
    return false;
  }
}
function LocalVideoPlayer({ fileUrl, fitMode }) {
  const isImage = isImageUrl(fileUrl);
  if (isImage) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "img",
      {
        src: fileUrl,
        alt: "",
        style: {
          width: "100%",
          height: "100%",
          objectFit: fitMode === "none" ? "none" : fitMode,
          background: "#000"
        }
      }
    );
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(LocalVideo, { fileUrl, fitMode });
}
function LocalVideo({ fileUrl, fitMode }) {
  const videoRef = reactExports.useRef(null);
  const pollIntervalRef = reactExports.useRef(null);
  const loopRef = reactExports.useRef({ mode: "infinite", count: 1 });
  const loopCounterRef = reactExports.useRef(0);
  const sendState = reactExports.useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const state = {
      currentTime: video.currentTime,
      duration: video.duration || 0,
      isPlaying: !video.paused && !video.ended
    };
    window.displayAPI.sendPlaybackState(state);
  }, []);
  reactExports.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    loopCounterRef.current = 0;
    pollIntervalRef.current = window.setInterval(sendState, 250);
    const handleCanPlay = () => {
      sendState();
      video.play().catch(() => {
      });
    };
    video.addEventListener("canplay", handleCanPlay);
    const handleEnded = () => {
      const loop = loopRef.current;
      if (loop.mode === "infinite") {
        video.currentTime = 0;
        video.play();
      } else if (loop.mode === "count") {
        loopCounterRef.current++;
        if (loopCounterRef.current < loop.count) {
          video.currentTime = 0;
          video.play();
        }
      }
    };
    video.addEventListener("ended", handleEnded);
    const unsubPlayback = window.displayAPI.onPlaybackCommand((cmd) => {
      if (!video) return;
      switch (cmd.type) {
        case "play":
          video.play();
          break;
        case "pause":
          video.pause();
          break;
        case "seek":
          video.currentTime = cmd.time;
          break;
        case "seekRelative":
          video.currentTime = video.currentTime + cmd.delta;
          break;
      }
    });
    const unsubLoop = window.displayAPI.onLoopSettings((settings) => {
      loopRef.current = settings;
      loopCounterRef.current = 0;
    });
    const unsubVolume = window.displayAPI.onVolumeChange((volume) => {
      if (!video) return;
      video.volume = volume / 100;
      video.muted = volume === 0;
    });
    return () => {
      video.removeEventListener("canplay", handleCanPlay);
      video.removeEventListener("ended", handleEnded);
      unsubPlayback();
      unsubLoop();
      unsubVolume();
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [sendState]);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "video",
    {
      ref: videoRef,
      src: fileUrl,
      autoPlay: true,
      muted: true,
      playsInline: true,
      style: {
        width: "100%",
        height: "100%",
        objectFit: fitMode === "none" ? "none" : fitMode,
        background: "#000"
      }
    }
  );
}
function formatTime(date) {
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${hours}:${minutes.toString().padStart(2, "0")} ${ampm}`;
}
function Clock() {
  const [time, setTime] = reactExports.useState(() => formatTime(/* @__PURE__ */ new Date()));
  reactExports.useEffect(() => {
    const interval = setInterval(() => {
      setTime(formatTime(/* @__PURE__ */ new Date()));
    }, 1e4);
    return () => clearInterval(interval);
  }, []);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      style: {
        position: "absolute",
        top: "24px",
        right: "32px",
        zIndex: 20,
        color: "#fff",
        fontSize: "28px",
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontWeight: 300,
        letterSpacing: "1px",
        textShadow: "0 2px 8px rgba(0,0,0,0.8)",
        pointerEvents: "none"
      },
      children: time
    }
  );
}
const defaultTransform = {
  scale: 1,
  translateX: 0,
  translateY: 0
};
function useDisplayIpc() {
  const [transform, setTransform] = reactExports.useState(defaultTransform);
  const [showLogo, setShowLogo] = reactExports.useState(true);
  const [localFileUrl, setLocalFileUrl] = reactExports.useState(null);
  const [fitMode, setFitMode] = reactExports.useState("contain");
  reactExports.useEffect(() => {
    const unsubTransform = window.displayAPI.onTransformUpdate((t) => {
      setTransform(t);
    });
    const unsubLogo = window.displayAPI.onShowLogo((visible) => {
      setShowLogo(visible);
    });
    const unsubLocalFile = window.displayAPI.onPlayLocalFile((fileUrl) => {
      setLocalFileUrl(fileUrl);
    });
    const unsubLoadVideo = window.displayAPI.onLoadVideo(() => {
      setLocalFileUrl(null);
    });
    const unsubFitMode = window.displayAPI.onVideoFitMode((mode) => {
      setFitMode(mode);
    });
    return () => {
      unsubTransform();
      unsubLogo();
      unsubLocalFile();
      unsubLoadVideo();
      unsubFitMode();
    };
  }, []);
  return { transform, showLogo, localFileUrl, fitMode };
}
const breatheLogo = "" + new URL("breathe-logo-D4ceQdKm.jpg", import.meta.url).href;
const PLAYER_W = 3840;
const PLAYER_H = 2160;
function App() {
  const { transform, showLogo, localFileUrl, fitMode } = useDisplayIpc();
  const [windowSize, setWindowSize] = reactExports.useState({ w: window.innerWidth, h: window.innerHeight });
  reactExports.useEffect(() => {
    const handleResize = () => {
      setWindowSize({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  const ytStyle = reactExports.useMemo(() => {
    if (fitMode === "contain") {
      const scaleX = windowSize.w / PLAYER_W;
      const scaleY = windowSize.h / PLAYER_H;
      const s = Math.min(scaleX, scaleY);
      return {
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: `translate(-50%, -50%) scale(${s})`,
        transformOrigin: "center center",
        width: `${PLAYER_W}px`,
        height: `${PLAYER_H}px`
      };
    }
    if (fitMode === "cover") {
      const scaleX = windowSize.w / PLAYER_W;
      const scaleY = windowSize.h / PLAYER_H;
      const s = Math.max(scaleX, scaleY);
      return {
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: `translate(-50%, -50%) scale(${s})`,
        transformOrigin: "center center",
        width: `${PLAYER_W}px`,
        height: `${PLAYER_H}px`
      };
    }
    return {
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: `translate(-50%, -50%) translate(${transform.translateX}px, ${transform.translateY}px) scale(${transform.scale})`,
      transformOrigin: "center center",
      width: `${PLAYER_W}px`,
      height: `${PLAYER_H}px`
    };
  }, [fitMode, transform, windowSize]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      style: {
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        background: "#000",
        position: "relative"
      },
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: ytStyle, children: /* @__PURE__ */ jsxRuntimeExports.jsx(YouTubePlayer, { active: !localFileUrl }) }),
        localFileUrl && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            style: {
              position: "absolute",
              inset: 0,
              zIndex: 5,
              background: "#000"
            },
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(LocalVideoPlayer, { fileUrl: localFileUrl, fitMode })
          }
        ),
        showLogo && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            style: {
              position: "absolute",
              inset: 0,
              zIndex: 10,
              background: "#000",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            },
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "img",
              {
                src: breatheLogo,
                alt: "Breathe",
                style: {
                  width: "2880px",
                  height: "960px",
                  objectFit: "contain"
                }
              }
            )
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, {})
      ]
    }
  );
}
ReactDOM.createRoot(document.getElementById("root")).render(
  /* @__PURE__ */ jsxRuntimeExports.jsx(React.StrictMode, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(App, {}) })
);
