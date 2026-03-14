import type { MovieDetail } from '../types'
import MovieNoteEditor from '../components/MovieNoteEditor'
import useExportPdf from '../hooks/useExportPdf'

interface MovieDetailPageProps {
  /** Detalle completo de la película obtenido desde OMDb */
  movie: MovieDetail
  /** Callback para volver a la vista de búsqueda */
  onBack: () => void
}

/**
 * Vista de detalle de una película.
 * Muestra poster, metadatos, sinopsis y el editor de apuntes TipTap.
 * La navegación de vuelta se gestiona con estado local en App.tsx (sin router).
 * Incluye botón para exportar toda la vista (info + apunte) como PDF.
 */
const MovieDetailPage = ({ movie, onBack }: MovieDetailPageProps) => {
  const posterSrc =
    movie.Poster !== 'N/A'
      ? movie.Poster
      : 'https://placehold.co/300x450?text=Sin+imagen'

  const { ref: contentRef, isExporting, exportPdf } = useExportPdf(movie.Title)

  return (
    <div className="flex flex-col gap-8">

      {/* Cabecera: botón volver + exportar PDF */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 w-fit text-sm text-gray-400 hover:text-white transition-colors duration-200"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Volver a resultados
        </button>

        <button
          onClick={exportPdf}
          disabled={isExporting}
          className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white bg-gray-700 hover:bg-gray-600 active:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
          </svg>
          {isExporting ? 'Exportando…' : 'Exportar PDF'}
        </button>
      </div>

      {/* Contenido exportable: hero + apunte */}
      <div ref={contentRef} className="flex flex-col gap-8 bg-gray-950 p-2 rounded-xl">

        {/* Hero: póster + datos principales */}
        <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
          <img
            src={posterSrc}
            alt={movie.Title}
            className="w-44 shrink-0 rounded-xl object-cover self-start shadow-lg"
          />

          <div className="flex flex-col gap-4">
            <div>
              <h1 className="text-3xl font-bold leading-tight text-white">{movie.Title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-400">
                <span>{movie.Year}</span>
                {movie.Runtime !== 'N/A' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{movie.Runtime}</span>
                  </>
                )}
                {movie.Genre !== 'N/A' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{movie.Genre}</span>
                  </>
                )}
              </div>
            </div>

            {/* Puntuación IMDb */}
            {movie.imdbRating !== 'N/A' && (
              <div className="flex items-center gap-1">
                <span className="text-yellow-400">★</span>
                <span className="font-semibold text-white">{movie.imdbRating}</span>
                <span className="text-sm text-gray-500">/ 10 · IMDb</span>
              </div>
            )}

            {/* Metadatos secundarios */}
            <dl className="flex flex-col gap-1 text-sm">
              {movie.Director !== 'N/A' && (
                <div className="flex gap-2">
                  <dt className="text-gray-500">Director</dt>
                  <dd className="text-gray-200">{movie.Director}</dd>
                </div>
              )}
              {movie.Actors !== 'N/A' && (
                <div className="flex gap-2">
                  <dt className="text-gray-500">Reparto</dt>
                  <dd className="text-gray-200">{movie.Actors}</dd>
                </div>
              )}
              {movie.Language !== 'N/A' && (
                <div className="flex gap-2">
                  <dt className="text-gray-500">Idioma</dt>
                  <dd className="text-gray-200">{movie.Language}</dd>
                </div>
              )}
            </dl>

            {/* Sinopsis */}
            {movie.Plot !== 'N/A' && (
              <p className="text-sm leading-relaxed text-gray-300">{movie.Plot}</p>
            )}
          </div>
        </div>

        <hr className="border-gray-800" />

        {/* Editor de apuntes — key fuerza re-montaje si cambia la película */}
        <MovieNoteEditor key={movie.imdbID} imdbID={movie.imdbID} />

      </div>
    </div>
  )
}

export default MovieDetailPage
