import { useState, useEffect } from 'react'
import type { PinnedVideo } from '../../../shared/types'

const TOTAL_SLOTS = 10
const STORAGE_KEY_PREFIX = 'pinned-videos-'
const PAGES_KEY = 'pinned-pages'

// Default pages that cannot be removed
const DEFAULT_PAGES = [
  { id: 'youtube', label: 'YouTube' },
  { id: 'local', label: 'Local' }
]

function loadCustomPages(): { id: string; label: string }[] {
  try {
    const raw = localStorage.getItem(PAGES_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch { /* ignore */ }
  return []
}

function saveCustomPages(pages: { id: string; label: string }[]) {
  localStorage.setItem(PAGES_KEY, JSON.stringify(pages))
}

function extractVideoId(input: string): string | null {
  const trimmed = input.trim()
  const patterns = [
    /(?:youtube\.com\/watch\?.*v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/
  ]
  for (const pattern of patterns) {
    const match = trimmed.match(pattern)
    if (match) return match[1]
  }
  return null
}

function getThumbnail(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`
}

const PasteIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
  </svg>
)

interface PinnedVideosProps {
  onPlayLink: (videoId: string) => void
  onPlayLocal: (fileUrl: string, fileName: string) => void
}

export default function PinnedVideos({ onPlayLink, onPlayLocal }: PinnedVideosProps) {
  const [customPages, setCustomPages] = useState<{ id: string; label: string }[]>(loadCustomPages)
  const [activePage, setActivePage] = useState('youtube')
  const [slots, setSlots] = useState<(PinnedVideo | null)[]>(Array(TOTAL_SLOTS).fill(null))
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editType, setEditType] = useState<'link' | 'local'>('link')
  const [editName, setEditName] = useState('')
  const [editUrl, setEditUrl] = useState('')
  const [editLocalUrl, setEditLocalUrl] = useState('')
  const [editLocalName, setEditLocalName] = useState('')
  const [editError, setEditError] = useState('')
  const [showAddPage, setShowAddPage] = useState(false)
  const [newPageName, setNewPageName] = useState('')
  const [renamingPage, setRenamingPage] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')

  const allPages = [...DEFAULT_PAGES, ...customPages]

  // Load from localStorage when active page changes
  useEffect(() => {
    const key = STORAGE_KEY_PREFIX + activePage
    try {
      const raw = localStorage.getItem(key)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed) && parsed.length === TOTAL_SLOTS) {
          setSlots(parsed)
          return
        }
      }
    } catch { /* ignore */ }
    setSlots(Array(TOTAL_SLOTS).fill(null))
  }, [activePage])

  // Save to localStorage whenever slots change
  useEffect(() => {
    const key = STORAGE_KEY_PREFIX + activePage
    localStorage.setItem(key, JSON.stringify(slots))
  }, [slots, activePage])

  // Set default edit type based on page
  useEffect(() => {
    if (activePage === 'local') setEditType('local')
    else if (activePage === 'youtube') setEditType('link')
  }, [activePage])

  const handleAddPage = () => {
    const name = newPageName.trim()
    if (!name) return
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '')
    if (allPages.some(p => p.id === id)) return
    const updated = [...customPages, { id, label: name }]
    setCustomPages(updated)
    saveCustomPages(updated)
    setActivePage(id)
    setNewPageName('')
    setShowAddPage(false)
  }

  const handleDeletePage = (pageId: string) => {
    if (DEFAULT_PAGES.some(p => p.id === pageId)) return
    const updated = customPages.filter(p => p.id !== pageId)
    setCustomPages(updated)
    saveCustomPages(updated)
    localStorage.removeItem(STORAGE_KEY_PREFIX + pageId)
    if (activePage === pageId) setActivePage('youtube')
  }

  const handleRenamePage = (pageId: string) => {
    const name = renameValue.trim()
    if (!name) { setRenamingPage(null); return }
    const updated = customPages.map(p => p.id === pageId ? { ...p, label: name } : p)
    setCustomPages(updated)
    saveCustomPages(updated)
    setRenamingPage(null)
  }

  const handleEdit = (index: number) => {
    const existing = slots[index]
    setEditingIndex(index)
    if (activePage === 'local') setEditType('local')
    else if (activePage === 'youtube') setEditType('link')
    else setEditType(existing?.type ?? 'link')
    setEditName(existing?.name ?? '')
    setEditUrl(existing?.type === 'link' && existing?.videoId ? `https://youtu.be/${existing.videoId}` : '')
    setEditLocalUrl(existing?.type === 'local' ? existing.fileUrl : '')
    setEditLocalName(existing?.type === 'local' ? existing.name : '')
    setEditError('')
  }

  const handlePasteUrl = async () => {
    try {
      const text = await navigator.clipboard.readText()
      if (text) { setEditUrl(text); setEditError('') }
    } catch { setEditError('Unable to read clipboard') }
  }

  const handlePasteName = async () => {
    try {
      const text = await navigator.clipboard.readText()
      if (text) setEditName(text)
    } catch { /* ignore */ }
  }

  const handleBrowseLocal = async () => {
    const fileUrl = await window.controlAPI.openLocalFile()
    if (fileUrl) {
      setEditLocalUrl(fileUrl)
      const decoded = decodeURIComponent(fileUrl)
      const name = decoded.split('/').pop() || 'Local file'
      setEditLocalName(name)
      if (!editName.trim()) setEditName(name)
      setEditError('')
    }
  }

  const handleSave = () => {
    if (editingIndex === null) return

    if (editType === 'link') {
      const videoId = extractVideoId(editUrl)
      if (!videoId) {
        setEditError('Invalid YouTube URL or video ID')
        return
      }
      const name = editName.trim() || `Video ${editingIndex + 1}`
      const newSlots = [...slots]
      newSlots[editingIndex] = {
        id: `${activePage}-${editingIndex}`,
        name,
        type: 'link',
        videoId,
        fileUrl: '',
        thumbnail: getThumbnail(videoId)
      }
      setSlots(newSlots)
    } else {
      if (!editLocalUrl) {
        setEditError('Please select a local file')
        return
      }
      const name = editName.trim() || editLocalName || `Local ${editingIndex + 1}`
      const newSlots = [...slots]
      newSlots[editingIndex] = {
        id: `${activePage}-${editingIndex}`,
        name,
        type: 'local',
        videoId: '',
        fileUrl: editLocalUrl,
        thumbnail: ''
      }
      setSlots(newSlots)
    }
    setEditingIndex(null)
    setEditError('')
  }

  const handleClear = () => {
    if (editingIndex === null) return
    const newSlots = [...slots]
    newSlots[editingIndex] = null
    setSlots(newSlots)
    setEditingIndex(null)
  }

  const handleCancel = () => {
    setEditingIndex(null)
    setEditError('')
  }

  const handleSlotClick = (slot: PinnedVideo) => {
    if (slot.type === 'local') {
      onPlayLocal(slot.fileUrl, slot.name)
    } else {
      onPlayLink(slot.videoId)
    }
  }

  const isCustomPage = !DEFAULT_PAGES.some(p => p.id === activePage)
  // For custom studio pages, show link/local toggle; for default pages, lock to their type
  const showTypeToggle = isCustomPage

  return (
    <div className="flex flex-col h-full">
      {/* Page tabs */}
      <div className="px-2 pt-2 pb-1 border-b border-gray-700">
        <div className="flex flex-wrap gap-1">
          {allPages.map((page) => (
            <div key={page.id} className="relative group">
              {renamingPage === page.id ? (
                <input
                  type="text"
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRenamePage(page.id)
                    if (e.key === 'Escape') setRenamingPage(null)
                  }}
                  onBlur={() => handleRenamePage(page.id)}
                  className="px-2 py-1 rounded text-xs bg-gray-700 border border-blue-500 text-white focus:outline-none w-20"
                  autoFocus
                />
              ) : (
                <button
                  onClick={() => { setActivePage(page.id); setEditingIndex(null) }}
                  onDoubleClick={() => {
                    if (!DEFAULT_PAGES.some(p => p.id === page.id)) {
                      setRenamingPage(page.id)
                      setRenameValue(page.label)
                    }
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                    activePage === page.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200'
                  }`}
                >
                  {page.label}
                </button>
              )}
              {/* Delete button for custom pages */}
              {!DEFAULT_PAGES.some(p => p.id === page.id) && activePage === page.id && (
                <button
                  onClick={(e) => { e.stopPropagation(); handleDeletePage(page.id) }}
                  className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center text-[8px] leading-none opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Delete page"
                >
                  ×
                </button>
              )}
            </div>
          ))}
          {/* Add new page button */}
          <button
            onClick={() => setShowAddPage(!showAddPage)}
            className="px-2 py-1 rounded text-xs font-medium bg-gray-800/50 text-gray-500 hover:bg-gray-700 hover:text-green-400 transition-colors border border-dashed border-gray-700 hover:border-green-500"
            title="Add new studio page"
          >
            +
          </button>
        </div>

        {/* New page input */}
        {showAddPage && (
          <div className="flex gap-1 mt-1.5">
            <input
              type="text"
              value={newPageName}
              onChange={(e) => setNewPageName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddPage()
                if (e.key === 'Escape') { setShowAddPage(false); setNewPageName('') }
              }}
              placeholder="Studio name..."
              className="flex-1 px-2 py-1 rounded bg-gray-800 border border-gray-600 text-white placeholder-gray-500 text-xs focus:outline-none focus:border-blue-500"
              autoFocus
            />
            <button
              onClick={handleAddPage}
              disabled={!newPageName.trim()}
              className="px-2 py-1 rounded bg-green-600 hover:bg-green-500 disabled:bg-gray-700 disabled:text-gray-500 text-white text-xs font-medium transition-colors"
            >
              Add
            </button>
          </div>
        )}
      </div>

      {/* Pinned video list */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1.5">
        {slots.map((slot, i) => (
          <div key={i}>
            {editingIndex === i ? (
              /* Edit mode */
              <div className="bg-gray-800 rounded-lg p-2.5 border border-blue-500 space-y-2">
                {/* Link / Local toggle — only on custom pages */}
                {showTypeToggle && (
                  <div className="flex gap-1">
                    {(['link', 'local'] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => { setEditType(t); setEditError('') }}
                        className={`flex-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                          editType === t
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        {t === 'link' ? 'Link' : 'Local'}
                      </button>
                    ))}
                  </div>
                )}

                {/* Name field with paste */}
                <div className="relative">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Video name..."
                    className="w-full px-2 py-1.5 pr-8 rounded bg-gray-700 border border-gray-600 text-white placeholder-gray-500 text-xs focus:outline-none focus:border-blue-500"
                    autoFocus
                  />
                  <button
                    onClick={handlePasteName}
                    title="Paste name from clipboard"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                  >
                    <PasteIcon />
                  </button>
                </div>

                {editType === 'link' ? (
                  /* YouTube URL field with paste */
                  <div className="relative">
                    <input
                      type="text"
                      value={editUrl}
                      onChange={(e) => { setEditUrl(e.target.value); setEditError('') }}
                      onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                      placeholder="YouTube URL or video ID..."
                      className="w-full px-2 py-1.5 pr-8 rounded bg-gray-700 border border-gray-600 text-white placeholder-gray-500 text-xs focus:outline-none focus:border-blue-500"
                    />
                    <button
                      onClick={handlePasteUrl}
                      title="Paste URL from clipboard"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                    >
                      <PasteIcon />
                    </button>
                  </div>
                ) : (
                  /* Local file picker */
                  <div className="flex gap-1.5">
                    <button
                      onClick={handleBrowseLocal}
                      className="flex-1 px-2 py-1.5 rounded bg-gray-700 border border-gray-600 text-xs text-left truncate hover:bg-gray-600 transition-colors"
                    >
                      {editLocalName ? (
                        <span className="text-green-400">{editLocalName}</span>
                      ) : (
                        <span className="text-gray-500">Choose file...</span>
                      )}
                    </button>
                  </div>
                )}

                {editError && <p className="text-red-400 text-xs">{editError}</p>}
                <div className="flex gap-1.5">
                  <button
                    onClick={handleSave}
                    className="flex-1 px-2 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors"
                  >
                    Save
                  </button>
                  {slots[i] && (
                    <button
                      onClick={handleClear}
                      className="px-2 py-1 rounded bg-red-600/80 hover:bg-red-500 text-white text-xs font-medium transition-colors"
                    >
                      Remove
                    </button>
                  )}
                  <button
                    onClick={handleCancel}
                    className="px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs font-medium transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : slot ? (
              /* Filled slot */
              <div
                className="flex items-center gap-2 bg-gray-800/60 hover:bg-gray-700/80 rounded-lg p-1.5 cursor-pointer group transition-colors"
                onClick={() => handleSlotClick(slot)}
                title={`Play: ${slot.name}`}
              >
                {slot.type === 'link' ? (
                  <img
                    src={slot.thumbnail}
                    alt={slot.name}
                    className="w-16 h-9 rounded object-cover flex-shrink-0 bg-gray-900"
                  />
                ) : (
                  <div className="w-16 h-9 rounded bg-gray-900 flex items-center justify-center flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white truncate leading-tight">{slot.name}</p>
                  <p className="text-[10px] text-gray-500 truncate">
                    {slot.type === 'link' ? slot.videoId : 'Local file'}
                  </p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); handleEdit(i) }}
                  className="p-1 rounded text-gray-500 hover:text-white hover:bg-gray-600 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
                  title="Edit"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
              </div>
            ) : (
              /* Empty slot */
              <button
                onClick={() => handleEdit(i)}
                className="w-full flex items-center gap-2 bg-gray-800/30 hover:bg-gray-800/60 rounded-lg p-1.5 transition-colors border border-dashed border-gray-700 hover:border-gray-500"
              >
                <div className="w-16 h-9 rounded bg-gray-800 flex items-center justify-center flex-shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </div>
                <span className="text-xs text-gray-600">Slot {i + 1} — click to add</span>
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
