import type { WatchlistItem } from '../types'
import { initDatabase, saveDatabase } from './database'

/**
 * Devuelve todos los items de la watchlist ordenados por fecha de adición (más reciente primero).
 */
export const getWatchlist = async (): Promise<WatchlistItem[]> => {
  const db = await initDatabase()
  const result = db.exec('SELECT id, imdbID, title, year, poster, addedAt FROM watchlist ORDER BY addedAt DESC')
  if (result.length === 0) return []

  return result[0].values.map((row) => ({
    id: row[0] as number,
    imdbID: row[1] as string,
    title: row[2] as string,
    year: row[3] as string,
    poster: row[4] as string,
    addedAt: row[5] as string,
  }))
}

/**
 * Agrega una película a la watchlist. Ignora si ya existe (UNIQUE en imdbID).
 */
export const addToWatchlist = async (item: Omit<WatchlistItem, 'id' | 'addedAt'>): Promise<void> => {
  const db = await initDatabase()
  db.run(
    'INSERT OR IGNORE INTO watchlist (imdbID, title, year, poster, addedAt) VALUES (?, ?, ?, ?, ?)',
    [item.imdbID, item.title, item.year, item.poster, new Date().toISOString()]
  )
  saveDatabase(db)
}

/**
 * Elimina una película de la watchlist por su imdbID.
 */
export const removeFromWatchlist = async (imdbID: string): Promise<void> => {
  const db = await initDatabase()
  db.run('DELETE FROM watchlist WHERE imdbID = ?', [imdbID])
  saveDatabase(db)
}

/**
 * Verifica si una película ya está en la watchlist.
 */
export const isInWatchlist = async (imdbID: string): Promise<boolean> => {
  const db = await initDatabase()
  const result = db.exec('SELECT 1 FROM watchlist WHERE imdbID = ?', [imdbID])
  return result.length > 0 && result[0].values.length > 0
}
