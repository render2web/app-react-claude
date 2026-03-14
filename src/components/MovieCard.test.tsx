import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MovieCard from './MovieCard'
import type { MovieSearchResult } from '../types'

// Película base reutilizada en la mayoría de los tests
const movieConPoster: MovieSearchResult = {
  imdbID: 'tt0372784',
  Title: 'Batman Begins',
  Year: '2005',
  Poster: 'https://example.com/batman.jpg',
  Type: 'movie',
}

const movieSinPoster: MovieSearchResult = {
  imdbID: 'tt9999999',
  Title: 'Película Sin Póster',
  Year: '2020',
  Poster: 'N/A',
  Type: 'movie',
}

describe('MovieCard', () => {
  it('debería renderizar el título de la película', () => {
    // Arrange
    render(<MovieCard movie={movieConPoster} onClick={() => {}} />)

    // Assert
    expect(screen.getByText('Batman Begins')).toBeInTheDocument()
  })

  it('debería renderizar el año de la película', () => {
    render(<MovieCard movie={movieConPoster} onClick={() => {}} />)

    expect(screen.getByText('2005')).toBeInTheDocument()
  })

  it('debería usar el src del póster cuando el Poster no es N/A', () => {
    render(<MovieCard movie={movieConPoster} onClick={() => {}} />)

    const img = screen.getByRole('img', { name: /Poster de Batman Begins/i })
    expect(img).toHaveAttribute('src', 'https://example.com/batman.jpg')
  })

  it('debería usar la imagen placeholder cuando el Poster es N/A', () => {
    render(<MovieCard movie={movieSinPoster} onClick={() => {}} />)

    const img = screen.getByRole('img', { name: /Poster de Película Sin Póster/i })
    expect(img).toHaveAttribute('src', 'https://placehold.co/300x450?text=Sin+imagen')
  })

  it('debería llamar al callback onClick al hacer clic en la tarjeta', async () => {
    // Arrange
    const handleClick = vi.fn()
    render(<MovieCard movie={movieConPoster} onClick={handleClick} />)
    const user = userEvent.setup()

    // Act
    await user.click(screen.getByRole('button', { name: /Ver detalles de Batman Begins/i }))

    // Assert
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('debería tener un aria-label descriptivo con título y año', () => {
    render(<MovieCard movie={movieConPoster} onClick={() => {}} />)

    const button = screen.getByRole('button', { name: /Ver detalles de Batman Begins \(2005\)/i })
    expect(button).toBeInTheDocument()
  })
})
