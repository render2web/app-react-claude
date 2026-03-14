import { Toaster } from 'react-hot-toast'

interface LayoutProps {
  children: React.ReactNode
}

/**
 * Envuelve toda la aplicación con estructura de página consistente:
 * cabecera con marca, área de contenido principal y pie de página.
 */
const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="flex flex-col min-h-screen bg-gray-950 text-white">
      <header className="sticky top-0 z-10 border-b border-gray-800 bg-gray-950/90 backdrop-blur-sm">
        <div className="mx-auto max-w-5xl px-4 py-4 flex items-center gap-3">
          <span className="text-2xl" aria-hidden="true">🎬</span>
          <span className="text-xl font-bold tracking-tight text-white">
            CineSearch
          </span>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8">
        {children}
      </main>

      <Toaster
        position="bottom-right"
        toastOptions={{
          error: {
            duration: 5000,
            style: {
              background: '#1f2937',
              color: '#f9fafb',
              border: '1px solid #374151',
            },
          },
        }}
      />

      <footer className="border-t border-gray-800">
        <div className="mx-auto max-w-5xl px-4 py-4 text-center text-sm text-gray-500">
          Datos proporcionados por{' '}
          <a
            href="https://www.omdbapi.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            OMDb API
          </a>
        </div>
      </footer>
    </div>
  )
}

export default Layout
