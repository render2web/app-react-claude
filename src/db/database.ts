import type { Database, SqlJsStatic } from 'sql.js'
import type { TipTapDocument } from '../types'

/**
 * Declaración global de window.initSqlJs.
 * La función la expone sql-wasm.js al cargarse como <script> clásico en index.html.
 */
declare global {
  interface Window {
    initSqlJs: (config: { locateFile: (filename: string) => string }) => Promise<SqlJsStatic>
  }
}

const DB_STORAGE_KEY = 'cinesearch_db'

/** Instancia singleton de la base de datos (se inicializa una sola vez) */
let dbInstance: Database | null = null

const CREATE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS watchlist (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    imdbID   TEXT NOT NULL UNIQUE,
    title    TEXT NOT NULL,
    year     TEXT NOT NULL,
    poster   TEXT NOT NULL,
    addedAt  TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS movie_notes (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    imdbID    TEXT NOT NULL UNIQUE,
    content   TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );
`

/**
 * Carga una instancia Database a partir del estado serializado en localStorage.
 * Devuelve null si no existe ningún estado previo almacenado.
 *
 * @param SQL - Objeto SqlJsStatic obtenido tras inicializar el motor WASM.
 */
export const loadDatabase = (SQL: SqlJsStatic): Database | null => {
  const stored = localStorage.getItem(DB_STORAGE_KEY)
  if (!stored) return null

  const binary = Uint8Array.from(atob(stored), (c) => c.charCodeAt(0))
  return new SQL.Database(binary)
}

/**
 * Serializa la BD completa y la persiste en localStorage como cadena Base64.
 * Debe invocarse después de cualquier operación de escritura (INSERT / UPDATE / DELETE).
 *
 * @param database - Instancia activa de la base de datos a persistir.
 */
export const saveDatabase = (database: Database): void => {
  const bytes = database.export()
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  localStorage.setItem(DB_STORAGE_KEY, btoa(binary))
}

/**
 * Inicializa (o devuelve) la instancia singleton de la BD SQLite compilada con WASM.
 * Usa window.initSqlJs expuesto por el <script src="/sql-wasm.js"> en index.html,
 * lo que evita cualquier problema de interop CJS/ESM en el bundler.
 * Si existe un estado previo en localStorage lo restaura; de lo contrario crea una BD vacía.
 * Las tablas se crean automáticamente si no existen.
 *
 * @throws Error si sql-wasm.js no está cargado o falla la inicialización del motor WASM.
 */
export const initDatabase = async (): Promise<Database> => {
  if (dbInstance) return dbInstance

  if (typeof window.initSqlJs !== 'function') {
    throw new Error(
      '[database] window.initSqlJs no está disponible. ' +
      'Asegúrate de que /sql-wasm.js está en public/ y se carga como <script> en index.html.',
    )
  }

  const SQL = await window.initSqlJs({
    // El archivo WASM está en public/ y Vite lo sirve en la raíz
    locateFile: () => '/sql-wasm.wasm',
  })

  dbInstance = loadDatabase(SQL) ?? new SQL.Database()
  dbInstance.run(CREATE_TABLES_SQL)

  return dbInstance
}

/**
 * Guarda o actualiza la nota TipTap asociada a una película (upsert por imdbID).
 * El documento TipTap se serializa como JSON antes de almacenarse en la columna TEXT.
 *
 * @param imdbID  - Identificador único de la película en IMDb.
 * @param content - Documento TipTap obtenido con editor.getJSON().
 */
export const saveMovieNote = async (imdbID: string, content: TipTapDocument): Promise<void> => {
  const db = await initDatabase()
  db.run(
    `INSERT INTO movie_notes (imdbID, content, updatedAt) VALUES (?, ?, ?)
     ON CONFLICT(imdbID) DO UPDATE SET
       content   = excluded.content,
       updatedAt = excluded.updatedAt`,
    [imdbID, JSON.stringify(content), new Date().toISOString()],
  )
  saveDatabase(db)
}
