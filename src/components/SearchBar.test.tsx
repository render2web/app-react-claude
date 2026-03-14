import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SearchBar from './SearchBar'

describe('SearchBar', () => {
  it('debería renderizar el input de búsqueda', () => {
    render(<SearchBar onSearch={() => {}} />)

    const input = screen.getByRole('textbox')
    expect(input).toBeInTheDocument()
  })

  it('debería renderizar el botón de búsqueda', () => {
    render(<SearchBar onSearch={() => {}} />)

    const button = screen.getByRole('button', { name: /buscar/i })
    expect(button).toBeInTheDocument()
  })

  it('debería tener el botón deshabilitado cuando el input está vacío', () => {
    render(<SearchBar onSearch={() => {}} />)

    const button = screen.getByRole('button', { name: /buscar/i })
    expect(button).toBeDisabled()
  })

  it('debería habilitar el botón al escribir texto en el input', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<SearchBar onSearch={() => {}} />)
    const input = screen.getByRole('textbox')

    // Act
    await user.type(input, 'Batman')

    // Assert
    const button = screen.getByRole('button', { name: /buscar/i })
    expect(button).not.toBeDisabled()
  })

  it('debería llamar a onSearch con el texto del input al hacer submit', async () => {
    // Arrange
    const handleSearch = vi.fn()
    const user = userEvent.setup()
    render(<SearchBar onSearch={handleSearch} />)
    const input = screen.getByRole('textbox')

    // Act
    await user.type(input, 'Batman')
    await user.click(screen.getByRole('button', { name: /buscar/i }))

    // Assert
    expect(handleSearch).toHaveBeenCalledWith('Batman')
    expect(handleSearch).toHaveBeenCalledTimes(1)
  })

  it('debería llamar a onSearch al presionar Enter en el input', async () => {
    // Arrange
    const handleSearch = vi.fn()
    const user = userEvent.setup()
    render(<SearchBar onSearch={handleSearch} />)
    const input = screen.getByRole('textbox')

    // Act
    await user.type(input, 'Inception')
    await user.keyboard('{Enter}')

    // Assert
    expect(handleSearch).toHaveBeenCalledWith('Inception')
  })

  it('no debería llamar a onSearch si el input solo tiene espacios en blanco', async () => {
    // Arrange
    const handleSearch = vi.fn()
    const user = userEvent.setup()
    render(<SearchBar onSearch={handleSearch} />)
    const input = screen.getByRole('textbox')

    // Act — escribir solo espacios y hacer submit directo (el botón estará deshabilitado)
    await user.type(input, '   ')

    // Assert — el botón sigue deshabilitado por query.trim().length === 0
    const button = screen.getByRole('button', { name: /buscar/i })
    expect(button).toBeDisabled()
    expect(handleSearch).not.toHaveBeenCalled()
  })

  it('debería mostrar texto "Buscando…" y deshabilitar el input cuando isLoading es true', () => {
    render(<SearchBar onSearch={() => {}} isLoading />)

    expect(screen.getByRole('button', { name: /buscando/i })).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toBeDisabled()
  })
})
