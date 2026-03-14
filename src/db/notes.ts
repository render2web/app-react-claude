import type { MovieNote, TipTapDocument } from '../types'
import { initDatabase, saveDatabase } from './database'

/**
 * Obtiene la nota TipTap asociada a una película por su imdbID.
 * Devuelve null si no existe ninguna nota guardada.
 *
 * @param imdbID - Identificador único de la película en IMDb.
 */
export const getMovieNote = async (imdbID: string): Promise<MovieNote | null> => {
  const db = await initDatabase()
  const result = db.exec(
    'SELECT id, imdbID, content, updatedAt FROM movie_notes WHERE imdbID = ?',
    [imdbID]
  )
  if (result.length === 0 || result[0].values.length === 0) return null

  const row = result[0].values[0]
  return {
    id: row[0] as number,
    imdbID: row[1] as string,
    content: JSON.parse(row[2] as string) as TipTapDocument,
    updatedAt: row[3] as string,
  }
}

/**
 * Elimina la nota de una película por su imdbID.
 * No hace nada si no existía ninguna nota previa.
 *
 * @param imdbID - Identificador único de la película en IMDb.
 */
export const deleteMovieNote = async (imdbID: string): Promise<void> => {
  const db = await initDatabase()
  db.run('DELETE FROM movie_notes WHERE imdbID = ?', [imdbID])
  saveDatabase(db)
}
