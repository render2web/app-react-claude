import { useState } from 'react'

interface SearchBarProps {
  /** Callback invocado con el término de búsqueda al enviar el formulario */
  onSearch: (query: string) => void
  /** Indica si hay una búsqueda en curso para deshabilitar el input */
  isLoading?: boolean
}

/**
 * Barra de búsqueda con form action de React 19.
 * Usa la prop action del form en lugar de onSubmit para eliminar e.preventDefault().
 * El estado query se mantiene solo para controlar el disabled del botón.
 */
const SearchBar = ({ onSearch, isLoading = false }: SearchBarProps) => {
  const [query, setQuery] = useState('')

  /**
   * Handler de React 19: recibe FormData directamente.
   * Extrae la query y la pasa al callback del padre.
   */
  const handleAction = (formData: FormData) => {
    const raw = formData.get('query')
    const trimmed = typeof raw === 'string' ? raw.trim() : ''
    if (trimmed) {
      onSearch(trimmed)
    }
  }

  return (
    <form action={handleAction} className="w-full">
      <div className="relative flex items-center gap-3">
        {/* Icono de lupa */}
        <div className="absolute left-4 pointer-events-none text-gray-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
            />
          </svg>
        </div>

        <input
          type="text"
          name="query"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar una película..."
          disabled={isLoading}
          className="
            flex-1 h-14 pl-12 pr-4
            rounded-xl border border-gray-700 bg-gray-800
            text-base text-white placeholder-gray-500
            outline-none
            focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/40
            disabled:opacity-50 disabled:cursor-not-allowed
            transition-all duration-200
          "
        />

        <button
          type="submit"
          disabled={isLoading || query.trim().length === 0}
          className="
            h-14 px-6
            rounded-xl
            text-sm font-semibold text-white
            bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-colors duration-200
          "
        >
          {isLoading ? 'Buscando…' : 'Buscar'}
        </button>
      </div>
    </form>
  )
}

export default SearchBar
