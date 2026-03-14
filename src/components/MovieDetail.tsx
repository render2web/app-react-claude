import type { MovieDetail as MovieDetailType } from '../types'

interface Props {
  /** Objeto con los datos completos de la película obtenidos de OMDb */
  movie: MovieDetailType
}

/**
 * Componente presentacional que muestra el hero de una película:
 * póster, título, metadatos principales (año, duración, género),
 * puntuación IMDb, ficha técnica (director, reparto, idioma) y sinopsis.
 * No gestiona navegación ni efectos secundarios — responsabilidad del padre.
 */
const MovieDetail = ({ movie }: Props) => {
  const posterSrc =
    movie.Poster !== 'N/A'
      ? movie.Poster
      : 'https://placehold.co/300x450?text=Sin+imagen'

  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
      {/* Póster */}
      <img
        src={posterSrc}
        alt={`Póster de ${movie.Title}`}
        className="w-44 shrink-0 rounded-xl object-cover self-start shadow-lg"
      />

      {/* Datos principales */}
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-bold leading-tight text-white">
            {movie.Title}
          </h1>

          {/* Año · Duración · Género */}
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

        {/* Ficha técnica */}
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
          {movie.Country !== 'N/A' && (
            <div className="flex gap-2">
              <dt className="text-gray-500">País</dt>
              <dd className="text-gray-200">{movie.Country}</dd>
            </div>
          )}
        </dl>

        {/* Sinopsis */}
        {movie.Plot !== 'N/A' && (
          <p className="text-sm leading-relaxed text-gray-300">{movie.Plot}</p>
        )}
      </div>
    </div>
  )
}

export default MovieDetail
