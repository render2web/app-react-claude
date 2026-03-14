# Analisis de Seguridad - CineSearch

## Alcance

Este documento analiza los riesgos de seguridad presentes en la aplicacion CineSearch en su estado actual: una SPA (Single Page Application) sin backend propio que se comunica con la API publica de OMDb y almacena datos localmente en el navegador.

---

## 1. Gestion de la API key de OMDb

### Mecanismo actual

La clave de API se inyecta en el codigo a traves de la variable de entorno `VITE_OMDB_API_KEY`. En `src/services/omdb.ts`:

```ts
const API_KEY = import.meta.env.VITE_OMDB_API_KEY as string
```

Vite sustituye `import.meta.env.VITE_OMDB_API_KEY` por el valor literal de la clave durante el proceso de compilacion (`npm run build`). El resultado es que la clave queda incrustada como una cadena de texto en el bundle JavaScript que se descarga al navegador.

### Exposicion de la clave en el bundle

Toda variable de entorno con el prefijo `VITE_` esta disenada explicitamente para ser publica. La documentacion oficial de Vite advierte que estas variables se incrustan en el bundle y son visibles para cualquier persona que descargue los archivos estaticos del sitio. Esto es una caracteristica del diseno, no un fallo accidental.

### Exposicion de la clave en cada peticion HTTP

Las dos funciones de `src/services/omdb.ts` construyen las URLs incluyendo la clave como parametro de consulta:

```ts
// searchMovies
const url = `${BASE_URL}/?apikey=${API_KEY}&s=${encodeURIComponent(query)}&type=movie`

// getMovieDetail
const url = `${BASE_URL}/?apikey=${API_KEY}&i=${encodeURIComponent(imdbID)}&plot=full`
```

Esto significa que:

- La clave aparece en texto plano en la pestana Network de las DevTools del navegador en cada busqueda y cada carga de detalle.
- La clave aparece en los registros (logs) de acceso de cualquier proxy o servidor intermedio que no use HTTPS.
- La clave es visible para cualquier extension del navegador con acceso a las peticiones de red.

---

## 2. Riesgos reales identificados

| ID  | Riesgo                                        | Impacto                                                                  | Probabilidad (uso personal) |
|-----|-----------------------------------------------|--------------------------------------------------------------------------|-----------------------------|
| R1  | Extraccion de la API key del bundle JS        | Un tercero puede realizar peticiones ilimitadas a OMDb con tu clave      | Media                       |
| R2  | Visualizacion de la clave en DevTools         | Cualquier persona con acceso fisico al navegador ve la clave             | Baja                        |
| R3  | Clave visible en logs de red intermedios      | Redes corporativas o proxies pueden capturar la clave                    | Baja (requiere HTTPS activo) |
| R4  | Abuso de cuota (quota exhaustion)             | Un tercero que robe la clave consume el limite de peticiones gratuitas   | Baja                        |
| R5  | Inyeccion de contenido desde la API           | Datos maliciosos en la respuesta de OMDb podrian ejecutar codigo         | Muy baja (ver seccion 4)    |

El plan gratuito de OMDb tiene un limite de 1.000 peticiones diarias. Un abuso de la clave podria consumir esa cuota, bloqueando el servicio para el usuario legitimo durante el dia.

---

## 3. Mitigaciones recomendadas

### 3.1 Proxy backend (mitigacion principal)

La solucion arquitectonicamente correcta es nunca exponer la clave al cliente. Esto se consigue introduciendo un servidor intermediario:

```
Navegador  →  POST /api/search?q=titulo  →  Proxy propio  →  OMDb API
                                                              (la key solo vive en el servidor)
```

El proxy puede ser un servidor Node.js, una funcion serverless (Vercel Functions, Netlify Functions, AWS Lambda) o cualquier backend minimo. El navegador nunca recibe ni conoce la `VITE_OMDB_API_KEY`.

### 3.2 Restriccion de dominio en el panel de OMDb

OMDb permite configurar restricciones de dominio para una API key desde el panel de usuario en [omdbapi.com](https://www.omdbapi.com). Si la aplicacion se despliega en un dominio fijo (por ejemplo `cinesearch.example.com`), se puede configurar la clave para que solo acepte peticiones originadas desde ese dominio. Esto no impide la extraccion de la clave del bundle, pero limita su utilidad para un atacante que la robe.

### 3.3 Rotacion periodica de la clave

Si se sospecha que la clave ha sido comprometida, se debe generar una nueva desde el panel de OMDb e invalidar la anterior. Para una aplicacion compilada (bundle estatico), la rotacion implica recompilar y redesplegar el proyecto con la nueva clave en `.env`.

### 3.4 Variables de entorno en CI/CD

En entornos de integracion continua (GitHub Actions, GitLab CI, etc.), la clave debe configurarse como secreto del repositorio, nunca como texto en archivos de configuracion versionados. El archivo `.env` nunca debe commitearse al repositorio (debe estar en `.gitignore`).

---

## 4. Analisis de los datos recibidos desde OMDb

### Renderizado en el DOM

Se ha inspeccionado el codigo de todos los componentes que muestran datos procedentes de la API. Ningun componente utiliza `dangerouslySetInnerHTML` ni manipula directamente `innerHTML`. Los valores se insertan siempre como contenido de texto a traves del sistema de renderizado de React:

```tsx
// En src/pages/MovieDetailPage.tsx — forma segura
<h1 className="text-3xl font-bold leading-tight text-white">{movie.Title}</h1>
<p className="text-sm leading-relaxed text-gray-300">{movie.Plot}</p>
<dd className="text-gray-200">{movie.Director}</dd>
```

React escapa automaticamente todos los caracteres especiales HTML (`<`, `>`, `&`, `"`, `'`) cuando se usa la sintaxis JSX `{variable}`. Esto neutraliza ataques de Cross-Site Scripting (XSS) basados en inyeccion de HTML en los campos de respuesta de la API.

El unico contenido que se renderiza como HTML es el generado por el editor TipTap, que produce HTML a partir de la estructura JSON `TipTapDocument` almacenada localmente. TipTap sanitiza internamente la salida HTML de su propio renderizador.

### Conclusiones sobre XSS

El riesgo de XSS a traves de datos de la API de OMDb es **muy bajo** en el estado actual del codigo. La ausencia de `dangerouslySetInnerHTML` y el uso exclusivo de interpolacion JSX son las garantias tecnicas de esta conclusion.

---

## 5. Politica de almacenamiento local

### Que se guarda en localStorage

La unica informacion almacenada en `localStorage` es la base de datos SQLite serializada bajo la clave `cinesearch_db` (definida en `src/db/database.ts` como `DB_STORAGE_KEY`). Su contenido es:

- Tabla `watchlist`: `imdbID`, `title`, `year`, `poster` (URL externa), `addedAt`.
- Tabla `movie_notes`: `imdbID`, `content` (JSON serializado de TipTap), `updatedAt`.

Todos estos datos son ingresados por el propio usuario o provienen de la API publica de OMDb, que no devuelve informacion de identificacion personal.

El valor en `localStorage` es un string Base64 que representa el archivo binario de SQLite. No esta cifrado. Cualquier script que se ejecute en el mismo origen puede leer este valor. Sin embargo, dado que se trata de una aplicacion sin autenticacion que almacena unicamente preferencias personales de peliculas, el impacto de esta exposicion es bajo.

### Que NO se guarda en localStorage

La `VITE_OMDB_API_KEY` **nunca** se escribe en `localStorage`. La clave solo existe:

1. En el archivo `.env` en disco (nunca versionado).
2. Como cadena literal incrustada en el bundle JavaScript generado por Vite.
3. Como parametro de consulta en las peticiones HTTP hacia `https://www.omdbapi.com`.

No existe ninguna ruta de codigo en `src/db/database.ts`, `src/db/notes.ts` ni `src/db/watchlist.ts` que persista la clave.

---

## 6. Nivel de riesgo general

| Contexto de despliegue                      | Nivel de riesgo | Justificacion                                                                                                   |
|---------------------------------------------|-----------------|-----------------------------------------------------------------------------------------------------------------|
| Uso personal en maquina local (`localhost`) | **BAJO**        | La clave solo esta expuesta localmente. El unico usuario con acceso al DevTools es el propio desarrollador.     |
| Despliegue en produccion publica            | **MEDIO**       | Cualquier visitante puede extraer la clave del bundle JS. Riesgo de abuso de cuota por terceros.                |
| Despliegue en produccion con proxy backend  | **BAJO**        | La clave deja de estar en el cliente. Los riesgos residuales son los de cualquier aplicacion web estandar.      |

### Recomendacion final

Para el uso educativo y personal descrito en la especificacion del proyecto, el nivel de riesgo actual es **aceptable**. Si se contempla un despliegue publico con usuarios reales, la implementacion de un proxy backend (seccion 3.1) es la unica mitigacion que elimina el riesgo de exposicion de la clave de forma definitiva.
