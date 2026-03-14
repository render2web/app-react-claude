import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { MovieSearchResult, MovieDetail } from '../types'

// Datos de prueba reutilizables
const mockSearchResult: MovieSearchResult = {
  imdbID: 'tt0372784',
  Title: 'Batman Begins',
  Year: '2005',
  Poster: 'https://example.com/batman.jpg',
  Type: 'movie',
}

const mockMovieDetail: MovieDetail = {
  imdbID: 'tt0372784',
  Title: 'Batman Begins',
  Year: '2005',
  Poster: 'https://example.com/batman.jpg',
  Plot: 'Bruce Wayne becomes Batman.',
  Actors: 'Christian Bale, Michael Caine',
  Director: 'Christopher Nolan',
  Genre: 'Action, Adventure',
  Runtime: '140 min',
  imdbRating: '8.2',
  Ratings: [{ Source: 'Internet Movie Database', Value: '8.2/10' }],
  Language: 'English',
  Country: 'USA',
}

// Configuramos import.meta.env antes de importar el módulo bajo prueba
// Vitest expone vi.stubEnv para esto de forma limpia
describe('omdb service', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_OMDB_API_KEY', 'test-api-key')
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  describe('searchMovies', () => {
    it('debería devolver un array de películas cuando la API responde con éxito', async () => {
      // Arrange
      const { searchMovies } = await import('./omdb')
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ Response: 'True', Search: [mockSearchResult] }),
          { status: 200 }
        )
      )

      // Act
      const results = await searchMovies('Batman')

      // Assert
      expect(results).toHaveLength(1)
      expect(results[0].Title).toBe('Batman Begins')
      expect(results[0].imdbID).toBe('tt0372784')
    })

    it('debería devolver array vacío cuando la API responde con Response: False', async () => {
      // Arrange
      const { searchMovies } = await import('./omdb')
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ Response: 'False', Error: 'Movie not found!' }),
          { status: 200 }
        )
      )

      // Act
      const results = await searchMovies('xyznoexiste123')

      // Assert
      expect(results).toEqual([])
    })

    it('debería devolver array vacío si la query está vacía', async () => {
      // Arrange
      const { searchMovies } = await import('./omdb')

      // Act
      const results = await searchMovies('   ')

      // Assert
      expect(results).toEqual([])
      expect(fetch).not.toHaveBeenCalled()
    })

    it('debería construir la URL con la query codificada correctamente', async () => {
      // Arrange
      const { searchMovies } = await import('./omdb')
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ Response: 'True', Search: [mockSearchResult] }),
          { status: 200 }
        )
      )

      // Act
      await searchMovies('El Señor de los Anillos')

      // Assert
      const calledUrl = mockFetch.mock.calls[0][0] as string
      expect(calledUrl).toContain('El%20Se%C3%B1or%20de%20los%20Anillos')
      expect(calledUrl).toContain('type=movie')
    })
  })

  describe('getMovieDetail', () => {
    it('debería devolver el detalle de una película cuando la API responde con éxito', async () => {
      // Arrange
      const { getMovieDetail } = await import('./omdb')
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ ...mockMovieDetail, Response: 'True' }),
          { status: 200 }
        )
      )

      // Act
      const detail = await getMovieDetail('tt0372784')

      // Assert
      expect(detail).not.toBeNull()
      expect(detail?.Title).toBe('Batman Begins')
      expect(detail?.Director).toBe('Christopher Nolan')
      expect(detail?.imdbRating).toBe('8.2')
    })

    it('debería devolver null cuando la API responde con Response: False', async () => {
      // Arrange
      const { getMovieDetail } = await import('./omdb')
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ Response: 'False', Error: 'Incorrect IMDb ID.' }),
          { status: 200 }
        )
      )

      // Act
      const detail = await getMovieDetail('tt0000000')

      // Assert
      expect(detail).toBeNull()
    })

    it('debería devolver null si el imdbID está vacío', async () => {
      // Arrange
      const { getMovieDetail } = await import('./omdb')

      // Act
      const detail = await getMovieDetail('')

      // Assert
      expect(detail).toBeNull()
      expect(fetch).not.toHaveBeenCalled()
    })

    it('debería incluir plot=full en la URL de detalle', async () => {
      // Arrange
      const { getMovieDetail } = await import('./omdb')
      const mockFetch = vi.mocked(fetch)
      mockFetch.mockResolvedValueOnce(
        new Response(
          JSON.stringify({ ...mockMovieDetail, Response: 'True' }),
          { status: 200 }
        )
      )

      // Act
      await getMovieDetail('tt0372784')

      // Assert
      const calledUrl = mockFetch.mock.calls[0][0] as string
      expect(calledUrl).toContain('plot=full')
      expect(calledUrl).toContain('tt0372784')
    })
  })
})
