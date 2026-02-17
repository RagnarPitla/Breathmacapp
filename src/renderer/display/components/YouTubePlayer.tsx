import { useYouTubePlayer } from '../hooks/useYouTubePlayer'

export default function YouTubePlayer({ active = true }: { active?: boolean }) {
  const { error } = useYouTubePlayer('yt-player', active)
  return (
    <>
      <div id="yt-player" />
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
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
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
