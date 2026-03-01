import YouTubePlayer from './components/YouTubePlayer'
import LocalVideoPlayer from './components/LocalVideoPlayer'
import Clock from './components/Clock'
import { useDisplayIpc } from './hooks/useIpc'
import breatheLogo from './assets/breathe-logo.jpg'

export default function App() {
  const { transform, showLogo, localFileUrl, fitMode, screenOff } = useDisplayIpc()

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        background: '#000',
        position: 'relative'
      }}
    >
      {/* YouTube webview fills viewport; video sizing handled by injected CSS */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          ...(fitMode === 'none'
            ? {
                transform: `translate(${transform.translateX}px, ${transform.translateY}px) scale(${transform.scale})`,
                transformOrigin: 'center center'
              }
            : {})
        }}
      >
        <YouTubePlayer active={!localFileUrl} fitMode={fitMode} />
      </div>

      {localFileUrl && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 5,
            background: '#000'
          }}
        >
          <LocalVideoPlayer fileUrl={localFileUrl} fitMode={fitMode} />
        </div>
      )}

      {showLogo && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 10,
            background: '#000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <img
            src={breatheLogo}
            alt="Breathe"
            style={{
              width: '2880px',
              height: '960px',
              objectFit: 'contain'
            }}
          />
        </div>
      )}

      <Clock />

      {/* Screen off overlay – z-index 30 covers everything */}
      {screenOff && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 30,
            background: '#000'
          }}
        />
      )}
    </div>
  )
}
