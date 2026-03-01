import { useRef } from 'react'
import { useYouTubePlayer } from '../hooks/useYouTubePlayer'
import type { VideoFitMode } from '../../../shared/types'

export default function YouTubePlayer({
  active = true,
  fitMode = 'contain'
}: {
  active?: boolean
  fitMode?: VideoFitMode
}) {
  const webviewRef = useRef<Electron.WebviewTag | null>(null)
  const { error } = useYouTubePlayer(webviewRef, active, fitMode)

  return (
    <>
      <webview
        ref={webviewRef as React.Ref<Electron.WebviewTag>}
        src="about:blank"
        partition="persist:youtube"
        style={{ width: '100%', height: '100%', border: 'none' }}
        // @ts-expect-error allowpopups is a valid webview attribute
        allowpopups="true"
      />
      {error && active && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0, 0, 0, 0.85)',
            zIndex: 2
          }}
        >
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>&#x26A0;&#xFE0F;</div>
          <p style={{ color: '#fff', fontSize: '28px', fontWeight: 600, marginBottom: '8px' }}>
            Video Unavailable
          </p>
          <p style={{ color: '#aaa', fontSize: '18px', maxWidth: '600px', textAlign: 'center' }}>
            {error}
          </p>
        </div>
      )}
    </>
  )
}
