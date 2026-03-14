# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Idioma y Comunicación
- **Idioma del Agente:** Responder y explicar siempre en Español.
- **Documentación:** Comentarios de funciones complejos siempre en Español (JSDoc).
- **Código:** Nombres de variables, funciones y archivos estrictamente en Inglés.

## Patrones de Código
- **Componentes:** Usar siempre `const ComponentName = () => { ... }` (Arrow Functions).
- **Tipado:** No usar jamás `any`. Si un tipo es desconocido, usar `unknown` o definir la interfaz en `src/types/index.ts` primero.
- **Tailwind:** Mantener las clases en orden lógico (Layout -> Spacing -> Typography -> Colors).

## Debugging y Errores
- Antes de intentar arreglar un error de red, verifica siempre si la `VITE_OMDB_API_KEY` está cargada en el contexto.
- Si hay un error de tipos, revisa primero `src/types/index.ts` antes de crear nuevos archivos de tipos.

## Commands

```bash
npm run dev       # Inicia el servidor de desarrollo (Vite HMR)
npm run build     # Compila TypeScript + genera bundle de producción
npm run lint      # Ejecuta ESLint sobre src/
npx tsc --noEmit  # Verifica tipos sin emitir archivos
```

No hay tests configurados en este proyecto.


## Herramientas de Documentación (MCP)
- **Context7**: Utiliza siempre `query-docs` para verificar sintaxis de librerías externas (React, Tailwind CSS v4, OMDb API) antes de proponer cambios en el código. No asumas conocimientos previos si la librería tiene documentación disponible en este MCP.

## Environment

Requiere un archivo `.env` en la raíz con:
```
VITE_OMDB_API_KEY=tu_api_key_aqui
```

La API key se obtiene gratis en [omdbapi.com](https://www.omdbapi.com/apikey.aspx). Sin ella, todas las búsquedas fallan silenciosamente (devuelven array vacío).

## Arquitectura

La app es un SPA sin router. La navegación entre vistas (búsqueda → detalle → watchlist) se gestiona con estado local en `App.tsx`.

```
src/
├── types/index.ts       # Todas las interfaces TypeScript del proyecto
├── services/omdb.ts     # Capa HTTP hacia OMDb API (searchMovies, getMovieDetail)
├── db/                  # Lógica SQLite: CRUD de WatchlistItem y Note
├── components/          # Componentes reutilizables (SearchBar, MovieCard, etc.)
├── pages/               # Vistas completas compuestas de components/
└── hooks/               # Custom hooks
```

### Capa de datos

- **OMDb API** (`services/omdb.ts`): fetch directo al navegador usando `VITE_OMDB_API_KEY`. Dos endpoints: búsqueda por título (`?s=`) y detalle por ID (`?i=`).
- **SQLite** (`db/`): almacena `WatchlistItem` y `Note` como JSON. Se usa con sentencias SQL puras, sin ORM.
- Las notas (`Note.content`) se guardan como **JSON serializado de TipTap**, no como HTML.

### Editor de texto

TipTap se usa exclusivamente para las notas de cada película. Extensiones requeridas según el spec: Bold, Italic, Heading (3 niveles), Code, CodeBlock, BulletList, HorizontalRule (todas incluidas en `StarterKit`).

## Restricciones del stack (según SPEC.md)

- **No usar** librerías de estado global (Redux, Zustand). Estado local con `useState`/`useReducer`.
- **No usar** React Router ni ningún router externo.
- **No usar** ORMs. Solo SQL puro para SQLite.
- **No usar** librerías de componentes UI (Material UI, shadcn, etc.). Solo TailwindCSS.

## TypeScript

Configuración estricta activa: `strict`, `noUnusedLocals`, `noUnusedParameters`. Usar `import type` para importaciones de solo tipos.
