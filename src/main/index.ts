import { app, BrowserWindow, screen, protocol, net, shell } from 'electron'
import { join } from 'path'
import { createServer } from 'http'
import { readFile, stat } from 'fs/promises'
import { registerIpcHandlers } from './ipc-handlers'

// Register custom protocol for serving local media files
// Must be called before app.whenReady()
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'local-media',
    privileges: {
      standard: true,
      secure: true,
      stream: true,
      bypassCSP: true,
      supportFetchAPI: true
    }
  }
])

let controlWindow: BrowserWindow | null = null
let displayWindow: BrowserWindow | null = null
let localServer: ReturnType<typeof createServer> | null = null

// MIME type map for serving static files
const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm'
}

/**
 * Start a local HTTP server to serve the display renderer files.
 * This gives YouTube a real http://localhost origin so embedding works.
 * Serves from the renderer root so both /display/ and /assets/ paths resolve.
 */
function startLocalServer(rendererDir: string): Promise<number> {
  return new Promise((resolve, reject) => {
    localServer = createServer(async (req, res) => {
      try {
        let urlPath = req.url || '/'
        // Strip query string
        urlPath = urlPath.split('?')[0]
        // Root serves display/index.html
        if (urlPath === '/' || urlPath === '') urlPath = '/display/index.html'

        const filePath = join(rendererDir, urlPath)

        // Security: prevent directory traversal
        if (!filePath.startsWith(rendererDir)) {
          res.writeHead(403)
          res.end('Forbidden')
          return
        }

        try {
          await stat(filePath)
        } catch {
          res.writeHead(404)
          res.end('Not Found')
          return
        }

        const ext = '.' + filePath.split('.').pop()
        const contentType = MIME_TYPES[ext] || 'application/octet-stream'
        const content = await readFile(filePath)
        res.writeHead(200, { 'Content-Type': contentType })
        res.end(content)
      } catch (e) {
        console.error('[local-server] Error:', e)
        res.writeHead(500)
        res.end('Internal Server Error')
      }
    })

    localServer.listen(0, '127.0.0.1', () => {
      const addr = localServer!.address()
      if (typeof addr === 'object' && addr) {
        console.log(`[local-server] Display server running at http://127.0.0.1:${addr.port}`)
        resolve(addr.port)
      } else {
        reject(new Error('Failed to get server address'))
      }
    })

    localServer.on('error', reject)
  })
}

async function createWindows(): Promise<void> {
  // Control window - standard window for the operator
  controlWindow = new BrowserWindow({
    width: 1120,
    height: 850,
    title: 'BreathYogaApp',
    webPreferences: {
      preload: join(__dirname, '../preload/control.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webviewTag: true
    }
  })

  // Display window - frameless, meant for external ultrawide monitor
  displayWindow = new BrowserWindow({
    width: 2880,
    height: 960,
    frame: false,
    resizable: true,
    backgroundColor: '#000000',
    webPreferences: {
      preload: join(__dirname, '../preload/display.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: false,
      webviewTag: true
    }
  })

  // Spoof user agent to look like regular Chrome so YouTube allows embedding
  const chromeUA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
  displayWindow.webContents.setUserAgent(chromeUA)

  // Make display window non-interactive (ignore all mouse events)
  displayWindow.setIgnoreMouseEvents(true)

  // Default control window to always-on-top
  controlWindow.setAlwaysOnTop(true)

  // Position display window fullscreen on external monitor
  const displays = screen.getAllDisplays()
  const primaryDisplay = screen.getPrimaryDisplay()
  const externalDisplay = displays.find(
    (d) => d.id !== primaryDisplay.id
  )
  if (externalDisplay) {
    displayWindow.setBounds(externalDisplay.bounds)
  } else {
    // Only one display — fill primary
    displayWindow.setBounds(primaryDisplay.bounds)
  }
  displayWindow.setFullScreen(true)

  // Register IPC relay between windows
  registerIpcHandlers(controlWindow, displayWindow)

  // Load renderer pages
  if (!app.isPackaged && process.env['ELECTRON_RENDERER_URL']) {
    // Dev mode: use Vite dev server
    controlWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}/control/`)
    displayWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}/display/`)
    displayWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    // Production: serve display window from local HTTP server so YouTube
    // sees http://localhost origin instead of file:// (which YouTube blocks)
    controlWindow.loadFile(join(__dirname, '../renderer/control/index.html'))
    try {
      const rendererDir = join(__dirname, '../renderer')
      const port = await startLocalServer(rendererDir)
      displayWindow.loadURL(`http://127.0.0.1:${port}/`)
      console.log(`[display] Loading from http://127.0.0.1:${port}/`)
    } catch (e) {
      console.error('[display] Local server failed, falling back to file://', e)
      displayWindow.loadFile(join(__dirname, '../renderer/display/index.html'))
    }
  }

  // Close both windows together
  controlWindow.on('closed', () => {
    controlWindow = null
    if (displayWindow && !displayWindow.isDestroyed()) {
      displayWindow.close()
    }
    displayWindow = null
  })

  displayWindow.on('closed', () => {
    displayWindow = null
    if (controlWindow && !controlWindow.isDestroyed()) {
      controlWindow.close()
    }
    controlWindow = null
  })
}

app.whenReady().then(async () => {
  // Handle local-media:// protocol requests by serving local files
  protocol.handle('local-media', (request) => {
    const url = new URL(request.url)
    const fullPath = url.hostname
      ? '/' + url.hostname + url.pathname
      : url.pathname
    const fileUrl = 'file://' + fullPath
    console.log('[local-media] request:', request.url)
    console.log('[local-media] resolved:', fileUrl)
    return net.fetch(fileUrl)
  })

  // Handle popups from webview (e.g. Google sign-in for YouTube)
  // Allow auth popups to open as in-app windows so login cookies stay
  // in the persist:youtube session. Users should click "Try another way"
  // if passkey auth appears, and use password or phone verification instead.
  app.on('web-contents-created', (_event, contents) => {
    if (contents.getType() === 'webview') {
      contents.setWindowOpenHandler(({ url }) => {
        return {
          action: 'allow',
          overrideBrowserWindowOptions: {
            width: 600,
            height: 700,
            autoHideMenuBar: true,
            webPreferences: {
              partition: 'persist:youtube',
              contextIsolation: true,
              nodeIntegration: false
            }
          }
        }
      })
    }
  })

  await createWindows()

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createWindows()
    }
  })
})

app.on('window-all-closed', () => {
  // Shut down local server when app quits
  if (localServer) {
    localServer.close()
    localServer = null
  }
  app.quit()
})
