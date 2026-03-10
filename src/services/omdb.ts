import type { MovieSearchResult, MovieDetail } from '../types'

const API_KEY = import.meta.env.VITE_OMDB_API_KEY as string
const BASE_URL = 'https://www.omdbapi.com'

export async function searchMovies(query: string): Promise<MovieSearchResult[]> {
  const res = await fetch(`${BASE_URL}/?s=${encodeURIComponent(query)}&apikey=${API_KEY}`)
  const data = await res.json()
  if (data.Response === 'False') return []
  return data.Search as MovieSearchResult[]
}

export async function getMovieDetail(imdbID: string): Promise<MovieDetail | null> {
  const res = await fetch(`${BASE_URL}/?i=${imdbID}&plot=full&apikey=${API_KEY}`)
  const data = await res.json()
  if (data.Response === 'False') return null
  return data as MovieDetail
}
