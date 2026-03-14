import { useState, useEffect } from 'react'
import type { MovieDetail } from './types'
import Layout from './components/Layout'
import SearchBar from './components/SearchBar'
import MovieDetailPage from './pages/MovieDetailPage'
import useMovies from './hooks/useMovies'
import MovieCard from './components/MovieCard'
import { getMovieDetail } from './services/omdb'

/**
 * Componente raíz de la aplicación SPA.
 * Gestiona la navegación entre la vista de búsqueda y la vista de detalle
 * mediante estado local (sin router externo).
 */
const App = () => {
  const { movies, isLoading, error, search } = useMovies()
  const [selectedMovieId, setSelectedMovieId] = useState<string | null>(null)
  const [movieDetail, setMovieDetail] = useState<MovieDetail | null>(null)
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)

  /**
   * Cuando cambia la película seleccionada, obtiene su detalle desde OMDb.
   * Si selectedMovieId es null (al volver), limpia el detalle.
   */
  useEffect(() => {
    if (!selectedMovieId) {
      setMovieDetail(null)
      return
    }

    const fetchDetail = async () => {
      setIsLoadingDetail(true)
      try {
        const detail = await getMovieDetail(selectedMovieId)
        setMovieDetail(detail)
      } finally {
        setIsLoadingDetail(false)
      }
    }

    fetchDetail()
  }, [selectedMovieId])

  /** Vuelve a la vista de búsqueda limpiando el estado de detalle */
  const handleBack = () => {
    setSelectedMovieId(null)
    setMovieDetail(null)
  }

  return (
    <Layout>
      {movieDetail ? (
        <MovieDetailPage movie={movieDetail} onBack={handleBack} />
      ) : (
        <div className="flex flex-col items-center gap-8 pt-12">

          {/* Cabecera */}
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-white">
              Descubre tu próxima película
            </h1>
            <p className="mt-3 text-lg text-gray-400">
              Busca, guarda y anota las películas que quieres ver.
            </p>
          </div>

          {/* Barra de búsqueda */}
          <div className="w-full max-w-2xl">
            <SearchBar onSearch={search} isLoading={isLoading} />
          </div>

          {/* Error de búsqueda */}
          {error && (
            <p className="text-sm text-red-400">{error}</p>
          )}

          {/* Indicador de carga del detalle */}
          {isLoadingDetail && (
            <p className="text-sm text-gray-400">Cargando película…</p>
          )}

          {/* Cuadrícula de resultados */}
          {movies.length > 0 && (
            <div className="w-full grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {movies.map((movie) => (
                <MovieCard
                  key={movie.imdbID}
                  movie={movie}
                  onClick={() => setSelectedMovieId(movie.imdbID)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </Layout>
  )
}

export default App
