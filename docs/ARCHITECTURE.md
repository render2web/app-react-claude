# Arquitectura de persistencia: SQLite ↔ LocalStorage

## Visión general

La app usa **sql.js** (SQLite compilado a WebAssembly) como motor de base de datos
en memoria. Dado que WebAssembly no tiene acceso directo al sistema de archivos del
navegador, la BD se serializa manualmente a **LocalStorage** tras cada escritura.

```
┌─────────────────────────────────────────────────────────┐
│                        Navegador                        │
│                                                         │
│  React UI                                               │
│     │  llama                                            │
│     ▼                                                   │
│  src/db/database.ts   ◄──── initDatabase()              │
│  src/db/notes.ts           saveMovieNote()              │
│  src/db/watchlist.ts       addToWatchlist()             │
│     │                                                   │
│     │  SQL puro (db.run / db.exec)                      │
│     ▼                                                   │
│  sql.js (WASM en memoria)                               │
│     │                                                   │
│     │  saveDatabase() → db.export() → Base64            │
│     ▼                                                   │
│  LocalStorage["cinesearch_db"]  (string Base64)         │
└─────────────────────────────────────────────────────────┘
```

---

## Ciclo de vida de la base de datos

### 1. Carga inicial — `initDatabase()`

```
Navegador arranca
      │
      ▼
window.initSqlJs()          ← sql-wasm.js cargado como <script> en index.html
      │
      ▼
loadDatabase(SQL)
      │
      ├─ localStorage["cinesearch_db"] existe?
      │       │ SÍ → decodifica Base64 → Uint8Array → new SQL.Database(binary)
      │       │ NO → new SQL.Database()   (BD vacía)
      │
      ▼
db.run(CREATE_TABLES_SQL)   ← CREATE TABLE IF NOT EXISTS (idempotente)
      │
      ▼
dbInstance = db             ← singleton, no se reinicializa en llamadas sucesivas
```

### 2. Escritura — cualquier INSERT / UPDATE / DELETE

```
saveMovieNote(imdbID, content)
addToWatchlist(item)
removeFromWatchlist(imdbID)
      │
      ▼
db.run(SQL, params)         ← SQL puro, sin ORM
      │
      ▼
saveDatabase(db)
      │
      ▼
db.export()                 → Uint8Array
      │
      ▼
String.fromCharCode(byte)   → string binaria
      │
      ▼
btoa(binary)                → Base64
      │
      ▼
localStorage.setItem("cinesearch_db", base64)
```

### 3. Lectura — SELECT

```
getMovieNote(imdbID)
getWatchlist()
      │
      ▼
db.exec(SQL, params)        ← devuelve QueryExecResult[]
      │
      ▼
result[0].values            ← SqlValue[][] (array de filas)
      │
      ▼
row[n] as string|number     ← cast explícito; sql.js tipifica como SqlValue
```

---

## Esquema de tablas

```sql
CREATE TABLE IF NOT EXISTS watchlist (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  imdbID   TEXT NOT NULL UNIQUE,
  title    TEXT NOT NULL,
  year     TEXT NOT NULL,
  poster   TEXT NOT NULL,
  addedAt  TEXT NOT NULL          -- ISO 8601
);

CREATE TABLE IF NOT EXISTS movie_notes (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  imdbID    TEXT NOT NULL UNIQUE,
  content   TEXT NOT NULL,        -- JSON serializado de TipTap (editor.getJSON())
  updatedAt TEXT NOT NULL         -- ISO 8601
);
```

### Formato de `movie_notes.content`

```json
{
  "type": "doc",
  "content": [
    {
      "type": "paragraph",
      "content": [
        { "type": "text", "text": "Mi apunte...",
          "marks": [{ "type": "bold" }] }
      ]
    }
  ]
}
```

Tipo TypeScript: `TipTapDocument` → `src/types/index.ts`
Serialización: `JSON.stringify(editor.getJSON())`
Deserialización: `JSON.parse(row) as TipTapDocument` → `editor.commands.setContent(doc)`

---

## Restricciones del stack respetadas

| Restricción (CLAUDE.md)       | Cumplimiento                                      |
|-------------------------------|---------------------------------------------------|
| Sin ORM                       | Solo `db.run()` y `db.exec()` con SQL puro        |
| Sin estado global             | Singleton local en `database.ts` (módulo ESM)     |
| Sin librerías de UI externas  | Tailwind únicamente                               |
| Sin React Router              | Navegación por `useState` en `App.tsx`            |
| `strict` TypeScript           | 0 errores con `tsc --noEmit --strict`             |
| Sin `any`                     | 0 ocurrencias — se usa `unknown` o interfaces     |

---

## Limitaciones conocidas

- **Tamaño**: LocalStorage tiene límite de ~5 MB por origen. Una BD muy grande
  (miles de notas con imágenes en Base64) podría superar ese límite.
- **Sin transacciones explícitas**: cada `db.run()` es autocommit. Si `saveDatabase()`
  falla después de `db.run()`, la BD en memoria y LocalStorage quedan desincronizados
  hasta el siguiente ciclo de escritura exitoso.
- **Sin WAL ni journaling**: al ser en memoria, no hay recuperación ante fallos de
  energía. La fuente de verdad es siempre LocalStorage.
