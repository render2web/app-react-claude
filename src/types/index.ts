// --- OMDb API Types ---

/** Resultado de búsqueda (OMDb Search endpoint) */
export interface MovieSearchResult {
  imdbID: string
  Title: string
  Year: string
  Poster: string
  Type: string
}

/** Detalle completo de una película (OMDb ID endpoint) */
export interface MovieDetail {
  imdbID: string
  Title: string
  Year: string
  Poster: string
  Plot: string
  Actors: string
  Director: string
  Genre: string
  Runtime: string
  imdbRating: string
  Ratings: { Source: string; Value: string }[]
  Language: string
  Country: string
}

// --- Watchlist & Notes Types ---

/** Item de la watchlist almacenado en SQLite */
export interface WatchlistItem {
  id: number
  imdbID: string
  title: string
  year: string
  poster: string
  addedAt: string
}

/**
 * Nodo del documento ProseMirror/TipTap.
 * attrs y marks usan unknown porque sus atributos varían según la extensión activa.
 */
export interface TipTapNode {
  type: string
  text?: string
  attrs?: Record<string, unknown>
  content?: TipTapNode[]
  marks?: Array<{ type: string; attrs?: Record<string, unknown> }>
}

/** Documento raíz de TipTap obtenido con editor.getJSON() */
export interface TipTapDocument {
  type: 'doc'
  content: TipTapNode[]
}

/** Nota enriquecida (TipTap JSON) asociada a una película */
export interface MovieNote {
  id: number
  imdbID: string
  content: TipTapDocument
  updatedAt: string
}

// --- Sharing Types ---

export interface ShareToken {
  token: string
  createdAt: string
}
