# Guia de Contribucion Tecnica - CineSearch

## Requisitos del entorno

| Herramienta | Version minima recomendada | Notas                                      |
|-------------|----------------------------|--------------------------------------------|
| Node.js     | 20.x LTS                   | Necesario para ejecutar Vite y el toolchain|
| npm         | 10.x                       | Incluido con Node.js 20                    |
| Git         | 2.x                        |                                            |

### Configuracion inicial

1. Clona el repositorio y accede a la carpeta del proyecto.
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Crea el archivo `.env` en la raiz del proyecto con tu API key de OMDb:
   ```
   VITE_OMDB_API_KEY=tu_api_key_aqui
   ```
   Sin esta variable, todas las busquedas fallan silenciosamente: la funcion `searchMovies` en `src/services/omdb.ts` verifica `if (!API_KEY || !query.trim()) return []` antes de hacer cualquier peticion HTTP.

---

## Comandos del proyecto

```bash
npm run dev       # Inicia el servidor de desarrollo con Vite HMR (hot module replacement)
npm run build     # Compila TypeScript (tsc -b) y genera el bundle de produccion con Vite
npm run lint      # Ejecuta ESLint sobre todos los archivos de src/
npx tsc --noEmit  # Verifica tipos TypeScript sin generar ningun archivo de salida
```

No existen tests automatizados en este proyecto. La verificacion de tipos con `npx tsc --noEmit` es la unica comprobacion estatica automatizable.

---

## Convenciones de codigo

Estas convenciones se extraen directamente del archivo `CLAUDE.md` del repositorio y son de obligado cumplimiento en todas las contribuciones.

### Componentes: Arrow Functions

Todos los componentes React se definen como constantes con arrow function. Nunca se usan declaraciones `function`:

```tsx
// Correcto
const MovieCard = ({ title }: MovieCardProps) => {
  return <div>{title}</div>
}

// Incorrecto — no usar en este proyecto
function MovieCard({ title }: MovieCardProps) {
  return <div>{title}</div>
}
```

### Tipado: prohibicion de `any`

No se permite el uso de `any` en ningun punto del codigo. Las opciones aceptadas son:

- Usar `unknown` cuando el tipo es genuinamente desconocido y se realizara una comprobacion posterior.
- Definir una interfaz nueva en `src/types/index.ts` antes de escribir el codigo que la usa.

El ejemplo de como manejar tipos variables en este proyecto es `TipTapNode` en `src/types/index.ts`, donde `attrs` y `marks` usan `Record<string, unknown>` porque sus atributos varian por extension.

### Importaciones de solo tipos: `import type`

Cuando una importacion se usa exclusivamente para anotaciones de tipo y no genera codigo JavaScript en tiempo de ejecucion, se debe usar `import type`:

```ts
// Correcto
import type { MovieDetail } from '../types'

// Incorrecto si MovieDetail solo se usa como tipo
import { MovieDetail } from '../types'
```

La configuracion de TypeScript tiene `strict: true`, `noUnusedLocals: true` y `noUnusedParameters: true`. Cualquier importacion o variable declarada que no se use causara error de compilacion.

### Clases de Tailwind: orden logico

Las clases de Tailwind deben escribirse siguiendo el orden: Layout → Spacing → Typography → Colors. Este orden facilita la lectura y la deteccion de clases duplicadas o contradictorias.

```tsx
// Correcto: flex (layout) → gap-3 (spacing) → text-sm (typography) → text-gray-300 (color)
<h3 className="flex items-center gap-3 text-sm font-semibold text-gray-300">

// Incorrecto: orden mezclado
<h3 className="text-gray-300 flex text-sm gap-3 font-semibold items-center">
```

### Idioma del codigo

Los nombres de variables, funciones, componentes, hooks, archivos y carpetas se escriben estrictamente en ingles. Los comentarios JSDoc de funciones complejas se escriben en espanol.

---

## Como añadir un nuevo componente

Sigue estos pasos para incorporar un componente reutilizable respetando las convenciones del proyecto:

**Paso 1: Define los tipos necesarios**

Si el componente necesita props con tipos nuevos, anidalos directamente en el mismo archivo como interfaz local. Si el tipo es compartido por multiples componentes, añadelo en `src/types/index.ts`.

**Paso 2: Crea el archivo en `src/components/`**

El nombre del archivo debe usar PascalCase y coincidir exactamente con el nombre del componente:

```
src/components/MovieCard.tsx
```

**Paso 3: Estructura minima de un componente**

```tsx
import type { MovieSearchResult } from '../types'

interface MovieCardProps {
  movie: MovieSearchResult
  onClick: (imdbID: string) => void
}

/**
 * Tarjeta individual de resultado de busqueda.
 * Muestra poster, titulo y ano de la pelicula.
 */
const MovieCard = ({ movie, onClick }: MovieCardProps) => {
  return (
    <div
      onClick={() => onClick(movie.imdbID)}
      className="flex flex-col gap-2 rounded-xl overflow-hidden bg-gray-800 hover:ring-2 hover:ring-indigo-500 transition-all duration-200 cursor-pointer"
    >
      <img
        src={movie.Poster !== 'N/A' ? movie.Poster : 'https://placehold.co/300x450?text=Sin+imagen'}
        alt={movie.Title}
        className="w-full aspect-[2/3] object-cover"
      />
      <div className="px-3 pb-3">
        <p className="text-sm font-semibold leading-snug text-white line-clamp-2">{movie.Title}</p>
        <p className="mt-1 text-xs text-gray-400">{movie.Year}</p>
      </div>
    </div>
  )
}

export default MovieCard
```

**Paso 4: Importa el componente donde se necesite**

```tsx
import MovieCard from '../components/MovieCard'
```

**Paso 5: Verifica tipos y lint**

```bash
npx tsc --noEmit
npm run lint
```

---

## Como añadir una nueva tabla SQLite

El motor de base de datos es sql.js (SQLite compilado a WebAssembly). No hay ORM; toda la logica usa SQL puro mediante `db.run()` y `db.exec()`.

**Paso 1: Define la interfaz TypeScript en `src/types/index.ts`**

Antes de tocar ningun archivo de la capa `db/`, define la forma del registro en `src/types/index.ts`. Ejemplo hipotetico para una tabla de etiquetas:

```ts
/** Etiqueta asociada a una pelicula */
export interface MovieTag {
  id: number
  imdbID: string
  label: string
  createdAt: string
}
```

**Paso 2: Añade el DDL a `CREATE_TABLES_SQL` en `src/db/database.ts`**

Abre `src/db/database.ts` y localiza la constante `CREATE_TABLES_SQL`. Añade el nuevo `CREATE TABLE IF NOT EXISTS` al final del bloque existente. La clausula `IF NOT EXISTS` garantiza que la migracion sea idempotente para usuarios con bases de datos preexistentes:

```ts
const CREATE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS watchlist ( ... );
  CREATE TABLE IF NOT EXISTS movie_notes ( ... );
  CREATE TABLE IF NOT EXISTS movie_tags (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    imdbID    TEXT NOT NULL,
    label     TEXT NOT NULL,
    createdAt TEXT NOT NULL
  );
`
```

**Paso 3: Crea un nuevo archivo CRUD en `src/db/`**

Crea `src/db/tags.ts` siguiendo el mismo patron que `src/db/watchlist.ts` y `src/db/notes.ts`: importa `initDatabase` y `saveDatabase` desde `./database`, y exporta funciones async con SQL puro.

```ts
import type { MovieTag } from '../types'
import { initDatabase, saveDatabase } from './database'

/**
 * Añade una etiqueta a una pelicula.
 *
 * @param imdbID - Identificador IMDb de la pelicula.
 * @param label  - Texto de la etiqueta.
 */
export const addMovieTag = async (imdbID: string, label: string): Promise<void> => {
  const db = await initDatabase()
  db.run(
    'INSERT INTO movie_tags (imdbID, label, createdAt) VALUES (?, ?, ?)',
    [imdbID, label, new Date().toISOString()]
  )
  saveDatabase(db)
}

/**
 * Devuelve todas las etiquetas de una pelicula.
 *
 * @param imdbID - Identificador IMDb de la pelicula.
 */
export const getMovieTags = async (imdbID: string): Promise<MovieTag[]> => {
  const db = await initDatabase()
  const result = db.exec(
    'SELECT id, imdbID, label, createdAt FROM movie_tags WHERE imdbID = ? ORDER BY createdAt ASC',
    [imdbID]
  )
  if (result.length === 0) return []
  return result[0].values.map((row) => ({
    id: row[0] as number,
    imdbID: row[1] as string,
    label: row[2] as string,
    createdAt: row[3] as string,
  }))
}
```

**Paso 4: Verifica que no hay errores de tipo**

```bash
npx tsc --noEmit
```

---

## Flujo de datos de la aplicacion

El siguiente diagrama describe como fluye la informacion desde la API externa hasta la interfaz de usuario:

```
OMDb API (https://www.omdbapi.com)
        |
        |  fetch() con VITE_OMDB_API_KEY como query param
        v
src/services/omdb.ts
  - searchMovies(query)   → Promise<MovieSearchResult[]>
  - getMovieDetail(id)    → Promise<MovieDetail | null>
        |
        |  tipos definidos en
        v
src/types/index.ts
  - MovieSearchResult
  - MovieDetail
        |
        |  llamado desde
        v
src/hooks/useMovies.ts
  - useMovies()  →  { movies, isLoading, error, search }
        |
        |  consumido por
        v
src/App.tsx
  - estado local: selectedMovieId, movieDetail
  - renderiza SearchBar + cuadricula de MovieSearchResult
  - al seleccionar una tarjeta → llama getMovieDetail → renderiza MovieDetailPage
        |
        v
src/pages/MovieDetailPage.tsx
  - recibe MovieDetail como prop
  - monta MovieNoteEditor con key={imdbID}
        |
        v
src/components/MovieNoteEditor.tsx
  - al montarse: getMovieNote(imdbID) desde src/db/notes.ts
  - al guardar:  saveMovieNote(imdbID, doc) desde src/db/database.ts
        |
        v
src/db/database.ts  (SQLite WASM en memoria + persistencia en localStorage)
```

El estado de navegacion (que pelicula esta seleccionada) nunca sale de `App.tsx`. No existe estado global, router externo ni contexto de React para la navegacion.
