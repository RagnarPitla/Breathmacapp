import { r as reactExports, j as jsxRuntimeExports, R as ReactDOM, a as React } from "./client-BnxsFMM2.js";
function extractVideoId$2(input) {
  const trimmed = input.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?.*v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match) return match[1];
  }
  return null;
}
function UrlInput({ onLoad }) {
  const [url, setUrl] = reactExports.useState("");
  const [error, setError] = reactExports.useState("");
  const handleLoad = () => {
    const videoId = extractVideoId$2(url);
    if (videoId) {
      setError("");
      window.controlAPI.sendLoadVideo(videoId);
      onLoad?.();
    } else {
      setError("Invalid YouTube URL or video ID");
    }
  };
  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrl(text);
        setError("");
      }
    } catch {
      setError("Unable to read clipboard");
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2 p-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-sm font-medium text-gray-300", children: "YouTube URL" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: url,
            onChange: (e) => setUrl(e.target.value),
            onKeyDown: (e) => e.key === "Enter" && handleLoad(),
            placeholder: "Paste YouTube URL or video ID...",
            className: "w-full px-3 py-2 pr-9 rounded-lg bg-gray-800 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: handlePaste,
            title: "Paste from clipboard",
            className: "absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors",
            children: /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "8", y: "2", width: "8", height: "4", rx: "1", ry: "1" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" })
            ] })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          onClick: handleLoad,
          className: "px-5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-medium text-sm transition-colors",
          children: "Load"
        }
      )
    ] }),
    error && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-red-400 text-xs", children: error })
  ] });
}
const PREVIEW_WIDTH = 600;
const PREVIEW_HEIGHT = 200;
const DISPLAY_WIDTH = 2880;
const DISPLAY_HEIGHT = 960;
const SCALE_FACTOR = PREVIEW_WIDTH / DISPLAY_WIDTH;
const PLAYER_W = 3840;
const PLAYER_H = 2160;
function PreviewBox({ transform, onPan, fitMode }) {
  const isDragging = reactExports.useRef(false);
  const lastPos = reactExports.useRef({ x: 0, y: 0 });
  const isManual = fitMode === "none";
  const handleMouseDown = reactExports.useCallback(
    (e) => {
      if (!isManual) return;
      isDragging.current = true;
      lastPos.current = { x: e.clientX, y: e.clientY };
      const handleMouseMove = (ev) => {
        if (!isDragging.current) return;
        const dx = (ev.clientX - lastPos.current.x) / SCALE_FACTOR;
        const dy = (ev.clientY - lastPos.current.y) / SCALE_FACTOR;
        lastPos.current = { x: ev.clientX, y: ev.clientY };
        onPan(dx, dy);
      };
      const handleMouseUp = () => {
        isDragging.current = false;
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    },
    [isManual, onPan]
  );
  const pv = reactExports.useMemo(() => {
    let s, tx = 0, ty = 0;
    if (fitMode === "contain") {
      s = Math.min(DISPLAY_WIDTH / PLAYER_W, DISPLAY_HEIGHT / PLAYER_H);
    } else if (fitMode === "cover") {
      s = Math.max(DISPLAY_WIDTH / PLAYER_W, DISPLAY_HEIGHT / PLAYER_H);
    } else {
      s = transform.scale;
      tx = transform.translateX;
      ty = transform.translateY;
    }
    const w = PLAYER_W * s;
    const h = PLAYER_H * s;
    const x = (DISPLAY_WIDTH - w) / 2 + tx;
    const y = (DISPLAY_HEIGHT - h) / 2 + ty;
    return {
      x: x * SCALE_FACTOR,
      y: y * SCALE_FACTOR,
      w: w * SCALE_FACTOR,
      h: h * SCALE_FACTOR
    };
  }, [fitMode, transform]);
  const hasCrop = pv.x < -0.5 || pv.y < -0.5 || pv.x + pv.w > PREVIEW_WIDTH + 0.5 || pv.y + pv.h > PREVIEW_HEIGHT + 0.5;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "text-sm font-medium text-gray-300 mb-2 block", children: [
      "Preview",
      isManual ? " (drag to pan)" : "",
      hasCrop && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-red-400 ml-2 text-xs", children: "Red = cropped" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        style: {
          position: "relative",
          width: PREVIEW_WIDTH,
          height: PREVIEW_HEIGHT,
          margin: hasCrop ? "30px auto" : "0 auto",
          cursor: isManual ? "grab" : "default"
        },
        onMouseDown: handleMouseDown,
        children: [
          hasCrop && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              style: {
                position: "absolute",
                left: pv.x,
                top: pv.y,
                width: pv.w,
                height: pv.h,
                background: "rgba(239, 68, 68, 0.2)",
                border: "1px dashed rgba(239, 68, 68, 0.5)",
                borderRadius: 4,
                pointerEvents: "none",
                zIndex: 1
              }
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              style: {
                position: "absolute",
                inset: 0,
                background: "#000",
                borderRadius: 8,
                overflow: "hidden",
                zIndex: 2
              },
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: pv.x,
                    top: pv.y,
                    width: pv.w,
                    height: pv.h,
                    background: "linear-gradient(135deg, #1a1a3e, #2d1b69)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    pointerEvents: "none"
                  },
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      style: {
                        color: "rgba(255,255,255,0.3)",
                        fontSize: 14,
                        fontWeight: 600,
                        userSelect: "none"
                      },
                      children: "VIDEO"
                    }
                  )
                }
              )
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              style: {
                position: "absolute",
                inset: 0,
                border: `2px solid ${hasCrop ? "#ef4444" : "#333"}`,
                borderRadius: 8,
                pointerEvents: "none",
                zIndex: 3
              }
            }
          )
        ]
      }
    )
  ] });
}
const PAN_STEP = 50;
function PanControls({ onPan, onResetCenter, onResetAll }) {
  const btnClass = "w-10 h-10 flex items-center justify-center rounded-lg bg-gray-700 hover:bg-gray-600 text-white font-bold transition-colors text-lg";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-6 px-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs text-gray-400 mb-1", children: "Pan" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-3 gap-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", {}),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: btnClass, onClick: () => onPan(0, PAN_STEP), children: "▲" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", {}),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: btnClass, onClick: () => onPan(PAN_STEP, 0), children: "◀" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            className: "w-10 h-10 flex items-center justify-center rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-xs font-medium transition-colors",
            onClick: onResetCenter,
            children: "CTR"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: btnClass, onClick: () => onPan(-PAN_STEP, 0), children: "▶" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", {}),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: btnClass, onClick: () => onPan(0, -PAN_STEP), children: "▼" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", {})
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        className: "px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-white text-sm transition-colors",
        onClick: onResetAll,
        children: "Reset All"
      }
    )
  ] });
}
function ZoomSlider({ scale, onScaleChange }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 px-4 flex-1", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs text-gray-400 whitespace-nowrap", children: "Zoom" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "input",
      {
        type: "range",
        min: 0.5,
        max: 3,
        step: 0.05,
        value: scale,
        onChange: (e) => onScaleChange(parseFloat(e.target.value)),
        className: "flex-1 accent-blue-500"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm text-gray-300 w-14 text-right font-mono", children: [
      Math.round(scale * 100),
      "%"
    ] })
  ] });
}
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
function TransportBar({ playbackState }) {
  const { currentTime, duration, isPlaying } = playbackState;
  const handlePlayPause = () => {
    window.controlAPI.sendPlaybackCommand({ type: isPlaying ? "pause" : "play" });
  };
  const handleSeekBack = () => {
    window.controlAPI.sendPlaybackCommand({ type: "seekRelative", delta: -10 });
  };
  const handleSeekForward = () => {
    window.controlAPI.sendPlaybackCommand({ type: "seekRelative", delta: 10 });
  };
  const handleScrub = (e) => {
    const time = parseFloat(e.target.value);
    window.controlAPI.sendPlaybackCommand({ type: "seek", time });
  };
  const btnClass = "w-10 h-10 flex items-center justify-center rounded-lg bg-gray-700 hover:bg-gray-600 text-white transition-colors";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2 p-4 bg-gray-900/50 rounded-lg mx-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-gray-400 font-mono w-12", children: formatTime(currentTime) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          type: "range",
          min: 0,
          max: duration || 1,
          step: 0.5,
          value: currentTime,
          onChange: handleScrub,
          className: "flex-1 accent-red-500"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-gray-400 font-mono w-12 text-right", children: formatTime(duration) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: btnClass, onClick: handleSeekBack, title: "Back 10s", children: "⏮" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          className: "w-12 h-12 flex items-center justify-center rounded-full bg-red-600 hover:bg-red-500 text-white text-xl transition-colors",
          onClick: handlePlayPause,
          title: isPlaying ? "Pause" : "Play",
          children: isPlaying ? "⏸" : "▶"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: btnClass, onClick: handleSeekForward, title: "Forward 10s", children: "⏭" })
    ] })
  ] });
}
function ScreenSelector() {
  const [displays, setDisplays] = reactExports.useState([]);
  const [selected, setSelected] = reactExports.useState("");
  const fetchDisplays = async () => {
    const list = await window.controlAPI.getDisplays();
    setDisplays(list);
    if (list.length > 0 && selected === "") {
      const nonPrimary = list.find((d) => !d.label.includes("Primary"));
      setSelected(nonPrimary?.id ?? list[0].id);
    }
  };
  reactExports.useEffect(() => {
    fetchDisplays();
  }, []);
  const handleChange = (displayId) => {
    setSelected(displayId);
    window.controlAPI.moveToDisplay(displayId);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs text-gray-400 whitespace-nowrap", children: "Display:" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "select",
      {
        value: selected,
        onChange: (e) => handleChange(Number(e.target.value)),
        className: "flex-1 px-2 py-1 rounded bg-gray-800 border border-gray-600 text-white text-xs focus:outline-none focus:border-blue-500",
        children: displays.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: d.id, children: d.label }, d.id))
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        onClick: fetchDisplays,
        className: "px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs transition-colors",
        title: "Refresh display list",
        children: "↻"
      }
    )
  ] });
}
function extractVideoId$1(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?.*v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}
function YouTubeBrowser({ onSendToDisplay }) {
  const webviewRef = reactExports.useRef(null);
  const [addressBar, setAddressBar] = reactExports.useState("https://www.youtube.com");
  const [canGoBack, setCanGoBack] = reactExports.useState(false);
  const [canGoForward, setCanGoForward] = reactExports.useState(false);
  const [videoId, setVideoId] = reactExports.useState(null);
  const [isReady, setIsReady] = reactExports.useState(false);
  const handleUrlChange = reactExports.useCallback((url) => {
    setAddressBar(url);
    setVideoId(extractVideoId$1(url));
    const wv = webviewRef.current;
    if (wv) {
      setCanGoBack(wv.canGoBack());
      setCanGoForward(wv.canGoForward());
    }
  }, []);
  reactExports.useEffect(() => {
    const wv = webviewRef.current;
    if (!wv) return;
    const onDomReady = () => setIsReady(true);
    const onNavigate = (e) => handleUrlChange(e.url);
    const onNavigateInPage = (e) => handleUrlChange(e.url);
    wv.addEventListener("dom-ready", onDomReady);
    wv.addEventListener("did-navigate", onNavigate);
    wv.addEventListener("did-navigate-in-page", onNavigateInPage);
    return () => {
      wv.removeEventListener("dom-ready", onDomReady);
      wv.removeEventListener("did-navigate", onNavigate);
      wv.removeEventListener("did-navigate-in-page", onNavigateInPage);
    };
  }, [handleUrlChange]);
  const handleSendToDisplay = () => {
    if (videoId) {
      window.controlAPI.sendLoadVideo(videoId);
      onSendToDisplay?.();
    }
  };
  const handleAddressSubmit = (e) => {
    e.preventDefault();
    const wv = webviewRef.current;
    if (!wv) return;
    let url = addressBar.trim();
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = "https://" + url;
    }
    wv.loadURL(url);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2 px-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => webviewRef.current?.goBack(),
          disabled: !canGoBack,
          className: "px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm disabled:opacity-30 disabled:cursor-not-allowed transition-colors",
          children: "←"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => webviewRef.current?.goForward(),
          disabled: !canGoForward,
          className: "px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm disabled:opacity-30 disabled:cursor-not-allowed transition-colors",
          children: "→"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => webviewRef.current?.reload(),
          className: "px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm transition-colors",
          children: "↻"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleAddressSubmit, className: "flex-1 flex", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: addressBar,
            onChange: (e) => setAddressBar(e.target.value),
            className: "flex-1 px-2 py-1 rounded-l bg-gray-800 border border-gray-600 text-white text-xs focus:outline-none focus:border-blue-500"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "submit",
            className: "px-3 py-1 rounded-r bg-gray-700 hover:bg-gray-600 border border-l-0 border-gray-600 text-gray-300 text-xs transition-colors",
            children: "Go"
          }
        )
      ] })
    ] }),
    videoId && /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: handleSendToDisplay,
        className: "w-full py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-medium text-sm transition-colors",
        children: "Send to Display"
      }
    ),
    !isReady && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-gray-500 text-center py-2", children: "Loading YouTube..." }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "webview",
      {
        ref: webviewRef,
        src: "https://www.youtube.com",
        partition: "persist:youtube",
        className: "w-full rounded-lg border border-gray-700",
        style: { height: "350px" },
        allowpopups: "true"
      }
    )
  ] });
}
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
function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
function LocalFileBrowser({ onPlay }) {
  const [folderPath, setFolderPath] = reactExports.useState(null);
  const [files, setFiles] = reactExports.useState([]);
  const [playingUrl, setPlayingUrl] = reactExports.useState(null);
  const [isDragOver, setIsDragOver] = reactExports.useState(false);
  const handleBrowse = async () => {
    const path = await window.controlAPI.browseFolder();
    if (path) {
      setFolderPath(path);
      const scanned = await window.controlAPI.scanFolder(path);
      setFiles(scanned);
    }
  };
  const handlePlay = (file) => {
    setPlayingUrl(file.fileUrl);
    onPlay(file.fileUrl, file.name);
  };
  const handleDrop = reactExports.useCallback(
    (e) => {
      e.preventDefault();
      setIsDragOver(false);
      const droppedFiles = Array.from(e.dataTransfer.files);
      const videoFile = droppedFiles.find((f) => {
        const ext = "." + f.name.split(".").pop()?.toLowerCase();
        return MEDIA_EXTENSIONS.has(ext);
      });
      if (videoFile && videoFile.path) {
        const filePath = videoFile.path;
        const mediaUrl = window.controlAPI.pathToMediaUrl(filePath);
        setPlayingUrl(mediaUrl);
        onPlay(mediaUrl, videoFile.name);
      }
    },
    [onPlay]
  );
  const handleDragOver = reactExports.useCallback((e) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);
  const handleDragLeave = reactExports.useCallback(() => {
    setIsDragOver(false);
  }, []);
  const folderName = folderPath?.split("/").pop() || "";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "flex flex-col gap-2 px-4",
      onDrop: handleDrop,
      onDragOver: handleDragOver,
      onDragLeave: handleDragLeave,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: handleBrowse,
              className: "px-3 py-1.5 rounded text-xs font-medium bg-gray-700 text-gray-300 hover:bg-gray-600 transition-colors",
              children: "Select Folder"
            }
          ),
          folderPath && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-gray-500 truncate flex-1", title: folderPath, children: folderName })
        ] }),
        files.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-0.5 max-h-96 overflow-y-auto rounded-lg bg-gray-900/50 p-1", children: files.map((file) => {
          const isPlaying = playingUrl === file.fileUrl;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => handlePlay(file),
              className: `group flex items-center gap-2 px-3 py-2 rounded text-left transition-colors ${isPlaying ? "bg-blue-600/30 text-white" : "text-gray-300 hover:bg-gray-700/50"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: `shrink-0 text-sm w-5 text-center ${isPlaying ? "text-green-400" : "text-gray-600 group-hover:text-gray-400"}`,
                    children: "▶"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs truncate flex-1", children: file.name }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-gray-500 shrink-0", children: formatSize(file.size) })
              ]
            },
            file.path
          );
        }) }),
        files.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: `flex items-center justify-center rounded-lg border-2 border-dashed py-6 transition-colors ${isDragOver ? "border-blue-500 bg-blue-500/10" : "border-gray-700 bg-gray-900/30"}`,
            children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-gray-500", children: isDragOver ? "Drop video file to play" : folderPath ? "No video files found" : "Select a folder or drop a video file here" })
          }
        )
      ]
    }
  );
}
const TOTAL_SLOTS = 10;
const STORAGE_KEY_PREFIX = "pinned-videos-";
const PAGES_KEY = "pinned-pages";
const DEFAULT_PAGES = [
  { id: "youtube", label: "YouTube" },
  { id: "local", label: "Local" }
];
function loadCustomPages() {
  try {
    const raw = localStorage.getItem(PAGES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
  }
  return [];
}
function saveCustomPages(pages) {
  localStorage.setItem(PAGES_KEY, JSON.stringify(pages));
}
function extractVideoId(input) {
  const trimmed = input.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?.*v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match) return match[1];
  }
  return null;
}
function getThumbnail(videoId) {
  return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
}
const PasteIcon = () => /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: [
  /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "8", y: "2", width: "8", height: "4", rx: "1", ry: "1" }),
  /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" })
] });
function PinnedVideos({ onPlayLink, onPlayLocal }) {
  const [customPages, setCustomPages] = reactExports.useState(loadCustomPages);
  const [activePage, setActivePage] = reactExports.useState("youtube");
  const [slots, setSlots] = reactExports.useState(Array(TOTAL_SLOTS).fill(null));
  const [editingIndex, setEditingIndex] = reactExports.useState(null);
  const [editType, setEditType] = reactExports.useState("link");
  const [editName, setEditName] = reactExports.useState("");
  const [editUrl, setEditUrl] = reactExports.useState("");
  const [editLocalUrl, setEditLocalUrl] = reactExports.useState("");
  const [editLocalName, setEditLocalName] = reactExports.useState("");
  const [editError, setEditError] = reactExports.useState("");
  const [showAddPage, setShowAddPage] = reactExports.useState(false);
  const [newPageName, setNewPageName] = reactExports.useState("");
  const [renamingPage, setRenamingPage] = reactExports.useState(null);
  const [renameValue, setRenameValue] = reactExports.useState("");
  const allPages = [...DEFAULT_PAGES, ...customPages];
  reactExports.useEffect(() => {
    const key = STORAGE_KEY_PREFIX + activePage;
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length === TOTAL_SLOTS) {
          setSlots(parsed);
          return;
        }
      }
    } catch {
    }
    setSlots(Array(TOTAL_SLOTS).fill(null));
  }, [activePage]);
  reactExports.useEffect(() => {
    const key = STORAGE_KEY_PREFIX + activePage;
    localStorage.setItem(key, JSON.stringify(slots));
  }, [slots, activePage]);
  reactExports.useEffect(() => {
    if (activePage === "local") setEditType("local");
    else if (activePage === "youtube") setEditType("link");
  }, [activePage]);
  const handleAddPage = () => {
    const name = newPageName.trim();
    if (!name) return;
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+$/, "");
    if (allPages.some((p) => p.id === id)) return;
    const updated = [...customPages, { id, label: name }];
    setCustomPages(updated);
    saveCustomPages(updated);
    setActivePage(id);
    setNewPageName("");
    setShowAddPage(false);
  };
  const handleDeletePage = (pageId) => {
    if (DEFAULT_PAGES.some((p) => p.id === pageId)) return;
    const updated = customPages.filter((p) => p.id !== pageId);
    setCustomPages(updated);
    saveCustomPages(updated);
    localStorage.removeItem(STORAGE_KEY_PREFIX + pageId);
    if (activePage === pageId) setActivePage("youtube");
  };
  const handleRenamePage = (pageId) => {
    const name = renameValue.trim();
    if (!name) {
      setRenamingPage(null);
      return;
    }
    const updated = customPages.map((p) => p.id === pageId ? { ...p, label: name } : p);
    setCustomPages(updated);
    saveCustomPages(updated);
    setRenamingPage(null);
  };
  const handleEdit = (index) => {
    const existing = slots[index];
    setEditingIndex(index);
    if (activePage === "local") setEditType("local");
    else if (activePage === "youtube") setEditType("link");
    else setEditType(existing?.type ?? "link");
    setEditName(existing?.name ?? "");
    setEditUrl(existing?.type === "link" && existing?.videoId ? `https://youtu.be/${existing.videoId}` : "");
    setEditLocalUrl(existing?.type === "local" ? existing.fileUrl : "");
    setEditLocalName(existing?.type === "local" ? existing.name : "");
    setEditError("");
  };
  const handlePasteUrl = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setEditUrl(text);
        setEditError("");
      }
    } catch {
      setEditError("Unable to read clipboard");
    }
  };
  const handlePasteName = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setEditName(text);
    } catch {
    }
  };
  const handleBrowseLocal = async () => {
    const fileUrl = await window.controlAPI.openLocalFile();
    if (fileUrl) {
      setEditLocalUrl(fileUrl);
      const decoded = decodeURIComponent(fileUrl);
      const name = decoded.split("/").pop() || "Local file";
      setEditLocalName(name);
      if (!editName.trim()) setEditName(name);
      setEditError("");
    }
  };
  const handleSave = () => {
    if (editingIndex === null) return;
    if (editType === "link") {
      const videoId = extractVideoId(editUrl);
      if (!videoId) {
        setEditError("Invalid YouTube URL or video ID");
        return;
      }
      const name = editName.trim() || `Video ${editingIndex + 1}`;
      const newSlots = [...slots];
      newSlots[editingIndex] = {
        id: `${activePage}-${editingIndex}`,
        name,
        type: "link",
        videoId,
        fileUrl: "",
        thumbnail: getThumbnail(videoId)
      };
      setSlots(newSlots);
    } else {
      if (!editLocalUrl) {
        setEditError("Please select a local file");
        return;
      }
      const name = editName.trim() || editLocalName || `Local ${editingIndex + 1}`;
      const newSlots = [...slots];
      newSlots[editingIndex] = {
        id: `${activePage}-${editingIndex}`,
        name,
        type: "local",
        videoId: "",
        fileUrl: editLocalUrl,
        thumbnail: ""
      };
      setSlots(newSlots);
    }
    setEditingIndex(null);
    setEditError("");
  };
  const handleClear = () => {
    if (editingIndex === null) return;
    const newSlots = [...slots];
    newSlots[editingIndex] = null;
    setSlots(newSlots);
    setEditingIndex(null);
  };
  const handleCancel = () => {
    setEditingIndex(null);
    setEditError("");
  };
  const handleSlotClick = (slot) => {
    if (slot.type === "local") {
      onPlayLocal(slot.fileUrl, slot.name);
    } else {
      onPlayLink(slot.videoId);
    }
  };
  const isCustomPage = !DEFAULT_PAGES.some((p) => p.id === activePage);
  const showTypeToggle = isCustomPage;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col h-full", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-2 pt-2 pb-1 border-b border-gray-700", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-1", children: [
        allPages.map((page) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative group", children: [
          renamingPage === page.id ? /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              value: renameValue,
              onChange: (e) => setRenameValue(e.target.value),
              onKeyDown: (e) => {
                if (e.key === "Enter") handleRenamePage(page.id);
                if (e.key === "Escape") setRenamingPage(null);
              },
              onBlur: () => handleRenamePage(page.id),
              className: "px-2 py-1 rounded text-xs bg-gray-700 border border-blue-500 text-white focus:outline-none w-20",
              autoFocus: true
            }
          ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: () => {
                setActivePage(page.id);
                setEditingIndex(null);
              },
              onDoubleClick: () => {
                if (!DEFAULT_PAGES.some((p) => p.id === page.id)) {
                  setRenamingPage(page.id);
                  setRenameValue(page.label);
                }
              },
              className: `px-2.5 py-1 rounded text-xs font-medium transition-colors ${activePage === page.id ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200"}`,
              children: page.label
            }
          ),
          !DEFAULT_PAGES.some((p) => p.id === page.id) && activePage === page.id && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: (e) => {
                e.stopPropagation();
                handleDeletePage(page.id);
              },
              className: "absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center text-[8px] leading-none opacity-0 group-hover:opacity-100 transition-opacity",
              title: "Delete page",
              children: "×"
            }
          )
        ] }, page.id)),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: () => setShowAddPage(!showAddPage),
            className: "px-2 py-1 rounded text-xs font-medium bg-gray-800/50 text-gray-500 hover:bg-gray-700 hover:text-green-400 transition-colors border border-dashed border-gray-700 hover:border-green-500",
            title: "Add new studio page",
            children: "+"
          }
        )
      ] }),
      showAddPage && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-1 mt-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: newPageName,
            onChange: (e) => setNewPageName(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter") handleAddPage();
              if (e.key === "Escape") {
                setShowAddPage(false);
                setNewPageName("");
              }
            },
            placeholder: "Studio name...",
            className: "flex-1 px-2 py-1 rounded bg-gray-800 border border-gray-600 text-white placeholder-gray-500 text-xs focus:outline-none focus:border-blue-500",
            autoFocus: true
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: handleAddPage,
            disabled: !newPageName.trim(),
            className: "px-2 py-1 rounded bg-green-600 hover:bg-green-500 disabled:bg-gray-700 disabled:text-gray-500 text-white text-xs font-medium transition-colors",
            children: "Add"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 overflow-y-auto px-2 py-2 space-y-1.5", children: slots.map((slot, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: editingIndex === i ? (
      /* Edit mode */
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-gray-800 rounded-lg p-2.5 border border-blue-500 space-y-2", children: [
        showTypeToggle && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-1", children: ["link", "local"].map((t) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: () => {
              setEditType(t);
              setEditError("");
            },
            className: `flex-1 px-2 py-1 rounded text-xs font-medium transition-colors ${editType === t ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`,
            children: t === "link" ? "Link" : "Local"
          },
          t
        )) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              value: editName,
              onChange: (e) => setEditName(e.target.value),
              placeholder: "Video name...",
              className: "w-full px-2 py-1.5 pr-8 rounded bg-gray-700 border border-gray-600 text-white placeholder-gray-500 text-xs focus:outline-none focus:border-blue-500",
              autoFocus: true
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: handlePasteName,
              title: "Paste name from clipboard",
              className: "absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(PasteIcon, {})
            }
          )
        ] }),
        editType === "link" ? (
          /* YouTube URL field with paste */
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                value: editUrl,
                onChange: (e) => {
                  setEditUrl(e.target.value);
                  setEditError("");
                },
                onKeyDown: (e) => e.key === "Enter" && handleSave(),
                placeholder: "YouTube URL or video ID...",
                className: "w-full px-2 py-1.5 pr-8 rounded bg-gray-700 border border-gray-600 text-white placeholder-gray-500 text-xs focus:outline-none focus:border-blue-500"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: handlePasteUrl,
                title: "Paste URL from clipboard",
                className: "absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(PasteIcon, {})
              }
            )
          ] })
        ) : (
          /* Local file picker */
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-1.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: handleBrowseLocal,
              className: "flex-1 px-2 py-1.5 rounded bg-gray-700 border border-gray-600 text-xs text-left truncate hover:bg-gray-600 transition-colors",
              children: editLocalName ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-green-400", children: editLocalName }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-gray-500", children: "Choose file..." })
            }
          ) })
        ),
        editError && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-red-400 text-xs", children: editError }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: handleSave,
              className: "flex-1 px-2 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors",
              children: "Save"
            }
          ),
          slots[i] && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: handleClear,
              className: "px-2 py-1 rounded bg-red-600/80 hover:bg-red-500 text-white text-xs font-medium transition-colors",
              children: "Remove"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: handleCancel,
              className: "px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs font-medium transition-colors",
              children: "Cancel"
            }
          )
        ] })
      ] })
    ) : slot ? (
      /* Filled slot */
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "flex items-center gap-2 bg-gray-800/60 hover:bg-gray-700/80 rounded-lg p-1.5 cursor-pointer group transition-colors",
          onClick: () => handleSlotClick(slot),
          title: `Play: ${slot.name}`,
          children: [
            slot.type === "link" ? /* @__PURE__ */ jsxRuntimeExports.jsx(
              "img",
              {
                src: slot.thumbnail,
                alt: slot.name,
                className: "w-16 h-9 rounded object-cover flex-shrink-0 bg-gray-900"
              }
            ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-16 h-9 rounded bg-gray-900 flex items-center justify-center flex-shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx("svg", { xmlns: "http://www.w3.org/2000/svg", width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className: "text-gray-500", children: /* @__PURE__ */ jsxRuntimeExports.jsx("polygon", { points: "5 3 19 12 5 21 5 3" }) }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-white truncate leading-tight", children: slot.name }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] text-gray-500 truncate", children: slot.type === "link" ? slot.videoId : "Local file" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: (e) => {
                  e.stopPropagation();
                  handleEdit(i);
                },
                className: "p-1 rounded text-gray-500 hover:text-white hover:bg-gray-600 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0",
                title: "Edit",
                children: /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" })
                ] })
              }
            )
          ]
        }
      )
    ) : (
      /* Empty slot */
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          onClick: () => handleEdit(i),
          className: "w-full flex items-center gap-2 bg-gray-800/30 hover:bg-gray-800/60 rounded-lg p-1.5 transition-colors border border-dashed border-gray-700 hover:border-gray-500",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-16 h-9 rounded bg-gray-800 flex items-center justify-center flex-shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className: "text-gray-600", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: "12", y1: "5", x2: "12", y2: "19" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: "5", y1: "12", x2: "19", y2: "12" })
            ] }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-gray-600", children: [
              "Slot ",
              i + 1,
              " — click to add"
            ] })
          ]
        }
      )
    ) }, i)) })
  ] });
}
function useControlIpc() {
  const [playbackState, setPlaybackState] = reactExports.useState({
    currentTime: 0,
    duration: 0,
    isPlaying: false
  });
  const [isPlayerReady, setIsPlayerReady] = reactExports.useState(false);
  reactExports.useEffect(() => {
    const unsubState = window.controlAPI.onPlaybackState((state) => {
      setPlaybackState(state);
    });
    const unsubReady = window.controlAPI.onPlayerReady(() => {
      setIsPlayerReady(true);
    });
    return () => {
      unsubState();
      unsubReady();
    };
  }, []);
  return { playbackState, isPlayerReady };
}
const DEFAULT_TRANSFORM = {
  scale: 1,
  translateX: 0,
  translateY: 0
};
function useTransform() {
  const [transform, setTransform] = reactExports.useState(DEFAULT_TRANSFORM);
  reactExports.useEffect(() => {
    window.controlAPI.sendTransform(transform);
  }, [transform]);
  const setScale = reactExports.useCallback((scale) => {
    setTransform((prev) => ({ ...prev, scale: Math.max(0.5, Math.min(3, scale)) }));
  }, []);
  const pan = reactExports.useCallback((dx, dy) => {
    setTransform((prev) => ({
      ...prev,
      translateX: prev.translateX + dx,
      translateY: prev.translateY + dy
    }));
  }, []);
  const setPan = reactExports.useCallback((x, y) => {
    setTransform((prev) => ({ ...prev, translateX: x, translateY: y }));
  }, []);
  const resetCenter = reactExports.useCallback(() => {
    setTransform((prev) => ({ ...prev, translateX: 0, translateY: 0 }));
  }, []);
  const resetAll = reactExports.useCallback(() => {
    setTransform(DEFAULT_TRANSFORM);
  }, []);
  return { transform, setScale, pan, setPan, resetCenter, resetAll };
}
function App() {
  const { playbackState, isPlayerReady } = useControlIpc();
  const { transform, setScale, pan, resetCenter, resetAll } = useTransform();
  const [inputMode, setInputMode] = reactExports.useState("url");
  const [logoVisible, setLogoVisible] = reactExports.useState(true);
  const [localFileName, setLocalFileName] = reactExports.useState(null);
  const [fitMode, setFitMode] = reactExports.useState("contain");
  const [loopMode, setLoopMode] = reactExports.useState("infinite");
  const [loopCount, setLoopCount] = reactExports.useState(2);
  const [volume, setVolume] = reactExports.useState(100);
  const [isMuted, setIsMuted] = reactExports.useState(false);
  const [alwaysOnTop, setAlwaysOnTop] = reactExports.useState(true);
  reactExports.useEffect(() => {
    window.controlAPI.setAlwaysOnTop(true);
    window.controlAPI.sendLoopSettings({ mode: "infinite", count: 2 });
  }, []);
  const handleToggleLogo = () => {
    const next = !logoVisible;
    setLogoVisible(next);
    window.controlAPI.sendShowLogo(next);
  };
  const handleToggleAlwaysOnTop = () => {
    const next = !alwaysOnTop;
    setAlwaysOnTop(next);
    window.controlAPI.setAlwaysOnTop(next);
  };
  const handleFitMode = (mode) => {
    setFitMode(mode);
    window.controlAPI.sendVideoFitMode(mode);
  };
  const handleLoopChange = (mode, count) => {
    setLoopMode(mode);
    const c = count ?? loopCount;
    if (count !== void 0) setLoopCount(c);
    window.controlAPI.sendLoopSettings({ mode, count: c });
  };
  const handleVolumeChange = (val) => {
    setVolume(val);
    setIsMuted(val === 0);
    window.controlAPI.sendVolume(val);
  };
  const handleToggleMute = () => {
    if (isMuted) {
      const restored = volume > 0 ? volume : 50;
      setIsMuted(false);
      setVolume(restored);
      window.controlAPI.sendVolume(restored);
    } else {
      setIsMuted(true);
      window.controlAPI.sendVolume(0);
    }
  };
  const handleHideLogo = () => {
    setLogoVisible(false);
    window.controlAPI.sendShowLogo(false);
  };
  const handlePlayLocalFile = (fileUrl, fileName) => {
    window.controlAPI.sendPlayLocalFile(fileUrl);
    setLocalFileName(fileName);
    handleHideLogo();
  };
  const handlePlayPinned = (videoId) => {
    window.controlAPI.sendLoadVideo(videoId);
    handleHideLogo();
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex h-full bg-[#1a1a2e]", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3 flex-1 min-w-0 py-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4 flex flex-col gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-lg font-bold text-white", children: "BreathEva Player" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-gray-500", children: [
              "Output: 2880 x 960 ·",
              " ",
              isPlayerReady ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-green-400", children: "Player ready" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-yellow-400", children: "Waiting for player..." })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: handleToggleLogo,
                className: `px-3 py-2 rounded-lg text-xs font-medium transition-colors ${logoVisible ? "bg-white text-black" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`,
                title: logoVisible ? "Hide logo on display" : "Show logo on display",
                children: logoVisible ? "LOGO ON" : "LOGO"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: handleToggleAlwaysOnTop,
                className: `px-3 py-2 rounded-lg text-xs font-medium transition-colors ${alwaysOnTop ? "bg-yellow-500 text-black" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`,
                title: alwaysOnTop ? "Disable always on top" : "Keep window always on top",
                children: alwaysOnTop ? "PINNED" : "PIN"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ScreenSelector, {})
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(PreviewBox, { transform, onPan: pan, fitMode }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TransportBar, { playbackState }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 px-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: handleToggleMute,
            className: `w-8 h-8 flex items-center justify-center rounded-lg text-sm transition-colors ${isMuted ? "bg-red-600/80 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`,
            title: isMuted ? "Unmute" : "Mute",
            children: isMuted ? "🔇" : "🔊"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "range",
            min: 0,
            max: 100,
            value: isMuted ? 0 : volume,
            onChange: (e) => handleVolumeChange(parseInt(e.target.value)),
            className: "flex-1 h-1.5 accent-blue-500",
            title: `Volume: ${isMuted ? 0 : volume}%`
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-gray-500 w-8 text-right", children: [
          isMuted ? 0 : volume,
          "%"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 px-4 flex-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-1", children: ["contain", "cover", "none"].map((mode) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => handleFitMode(mode),
            className: `px-2 py-1 rounded text-xs font-medium transition-colors ${fitMode === mode ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`,
            children: mode === "contain" ? "Fit" : mode === "cover" ? "Fill" : "Manual"
          },
          mode
        )) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-px h-5 bg-gray-700" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-gray-400", children: "Loop:" }),
          ["off", "infinite", "count"].map((mode) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => handleLoopChange(mode),
              className: `px-2 py-1 rounded text-xs font-medium transition-colors ${loopMode === mode ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`,
              children: mode === "off" ? "Off" : mode === "infinite" ? "Loop" : "Count"
            },
            mode
          )),
          loopMode === "count" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "number",
              min: 1,
              max: 99,
              value: loopCount,
              onChange: (e) => handleLoopChange("count", Math.max(1, parseInt(e.target.value) || 1)),
              title: "Number of loops",
              className: "w-14 px-2 py-1 rounded text-xs bg-gray-700 text-white border border-gray-600 text-center"
            }
          )
        ] })
      ] }),
      fitMode === "none" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(PanControls, { onPan: pan, onResetCenter: resetCenter, onResetAll: resetAll }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ZoomSlider, { scale: transform.scale, onScaleChange: setScale })
      ] }),
      localFileName && inputMode !== "local" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-green-400 truncate", children: [
        "Playing: ",
        localFileName
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-1 px-4", children: [
        { key: "url", label: "URL Input" },
        { key: "browse", label: "YouTube" },
        { key: "local", label: "Local Files" }
      ].map(({ key, label }) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => setInputMode(key),
          className: `px-3 py-1 rounded text-xs font-medium transition-colors ${inputMode === key ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`,
          children: label
        },
        key
      )) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 overflow-y-auto min-h-0", children: [
        inputMode === "url" && /* @__PURE__ */ jsxRuntimeExports.jsx(UrlInput, { onLoad: handleHideLogo }),
        inputMode === "browse" && /* @__PURE__ */ jsxRuntimeExports.jsx(YouTubeBrowser, { onSendToDisplay: handleHideLogo }),
        inputMode === "local" && /* @__PURE__ */ jsxRuntimeExports.jsx(LocalFileBrowser, { onPlay: handlePlayLocalFile })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-64 border-l border-gray-700 flex flex-col min-h-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(PinnedVideos, { onPlayLink: handlePlayPinned, onPlayLocal: handlePlayLocalFile }) })
  ] });
}
ReactDOM.createRoot(document.getElementById("root")).render(
  /* @__PURE__ */ jsxRuntimeExports.jsx(React.StrictMode, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(App, {}) })
);
