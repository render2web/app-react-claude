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

/** Nota enriquecida (TipTap JSON) asociada a una película */
export interface Note {
  id: number
  imdbID: string
  content: string // JSON serializado de TipTap
  updatedAt: string
}

// --- Sharing Types ---

export interface ShareToken {
  token: string
  createdAt: string
}
