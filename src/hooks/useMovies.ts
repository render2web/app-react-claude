import { useActionState } from 'react'
import type { MovieSearchResult } from '../types'
import { searchMovies } from '../services/omdb'

interface MoviesState {
  movies: MovieSearchResult[]
  error: string | null
}

interface UseMoviesReturn {
  movies: MovieSearchResult[]
  isLoading: boolean
  error: string | null
  search: (query: string) => void
}

const initialState: MoviesState = { movies: [], error: null }

/**
 * Función action de React 19. Recibe el estado anterior y la query.
 * Devuelve el nuevo estado con los resultados o el mensaje de error.
 */
const fetchMovies = async (
  _prevState: MoviesState,
  query: string
): Promise<MoviesState> => {
  if (!query.trim()) return initialState

  try {
    const results = await searchMovies(query)
    return {
      movies: results,
      error: results.length === 0
        ? 'No se encontraron resultados para esa búsqueda.'
        : null,
    }
  } catch {
    return { movies: [], error: 'Error al conectar con la API. Inténtalo de nuevo.' }
  }
}

/**
 * Hook para gestionar el estado de búsqueda de películas.
 * Usa useActionState de React 19: consolida movies, error e isLoading en un solo estado.
 */
const useMovies = (): UseMoviesReturn => {
  const [state, dispatch, isPending] = useActionState(fetchMovies, initialState)

  return {
    movies: state.movies,
    isLoading: isPending,
    error: state.error,
    search: dispatch,
  }
}

export default useMovies
