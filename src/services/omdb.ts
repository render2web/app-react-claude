import type { MovieSearchResult, MovieDetail } from '../types'

const API_KEY = import.meta.env.VITE_OMDB_API_KEY as string
const BASE_URL = 'https://www.omdbapi.com'

/**
 * Busca películas por título en la OMDb API.
 * Devuelve un array vacío si no hay resultados o falta la API key.
 */
export const searchMovies = async (query: string): Promise<MovieSearchResult[]> => {
  if (!API_KEY || !query.trim()) return []

  const url = `${BASE_URL}/?apikey=${API_KEY}&s=${encodeURIComponent(query)}&type=movie`
  const response = await fetch(url)
  const data = await response.json()

  if (data.Response === 'False') return []
  return data.Search as MovieSearchResult[]
}

/**
 * Obtiene el detalle completo de una película por su imdbID.
 */
export const getMovieDetail = async (imdbID: string): Promise<MovieDetail | null> => {
  if (!API_KEY || !imdbID) return null

  const url = `${BASE_URL}/?apikey=${API_KEY}&i=${encodeURIComponent(imdbID)}&plot=full`
  const response = await fetch(url)
  const data = await response.json()

  if (data.Response === 'False') return null
  return data as MovieDetail
}
