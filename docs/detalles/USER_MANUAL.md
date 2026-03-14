# Manual de Usuario - CineSearch

## Introduccion

CineSearch es una aplicacion web de pagina unica (SPA) que permite buscar peliculas en la base de datos de OMDb, consultar sus detalles completos y escribir apuntes personales enriquecidos para cada titulo. Toda la informacion personal (apuntes) se almacena localmente en el navegador, sin necesidad de cuenta ni servidor propio.

---

## Requisitos previos

Antes de usar CineSearch necesitas:

1. **API key de OMDb**: la aplicacion se comunica con la API publica de OMDb para obtener los resultados de busqueda y los detalles de cada pelicula. Sin esta clave todas las busquedas devuelven un resultado vacio.
   - Registrate en [https://www.omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx) para obtener una clave gratuita.
   - Una vez obtenida, el responsable de la instalacion debe configurarla en el archivo `.env` de la raiz del proyecto: `VITE_OMDB_API_KEY=tu_clave_aqui`.

2. **Navegador moderno**: la base de datos local usa SQLite compilado a WebAssembly. Funciona en Chrome, Firefox, Edge y Safari en sus versiones actuales.

3. **Conexion a internet**: las imagenes y los datos de peliculas se descargan desde los servidores de OMDb en tiempo real.

---

## Como buscar peliculas

La pantalla principal muestra la barra de busqueda del componente `SearchBar` en el centro de la pagina.

**Pasos:**

1. Haz clic en el campo de texto con el texto de ayuda "Buscar una pelicula...".
2. Escribe el titulo de la pelicula que deseas encontrar. Puedes escribir un titulo completo o parcial.
3. Pulsa el boton **Buscar** o la tecla **Enter**.
4. Mientras se realiza la consulta, el boton muestra el texto "Buscando..." y el campo queda deshabilitado para evitar busquedas duplicadas.
5. Los resultados aparecen en una cuadricula con el poster, el titulo y el ano de cada pelicula.

Si no se encuentra ningun resultado, aparece el mensaje "No se encontraron resultados para esa busqueda." en rojo bajo la barra.

Si hay un problema de conectividad, aparece el mensaje "Error al conectar con la API. Intentalo de nuevo."

> Nota: el boton de busqueda permanece deshabilitado mientras el campo de texto este vacio, incluyendo espacios en blanco.

---

## Como navegar al detalle de una pelicula

Desde la cuadricula de resultados:

1. Haz clic sobre cualquier tarjeta de pelicula (poster o titulo).
2. La aplicacion realiza una segunda consulta a OMDb para obtener el detalle completo. Mientras carga, aparece brevemente el texto "Cargando pelicula..." en la pantalla de busqueda.
3. Una vez cargado, se muestra la vista de detalle con:
   - Poster en alta resolucion (o una imagen de reemplazo si no esta disponible).
   - Titulo, ano, duracion y genero.
   - Puntuacion de IMDb.
   - Director, reparto e idioma.
   - Sinopsis completa.
   - Editor de apuntes personales en la seccion inferior.

La navegacion no usa URLs ni el boton de retroceso del navegador; se gestiona mediante estado interno de la aplicacion.

---

## Como escribir y guardar apuntes con el editor TipTap

Cada pelicula tiene asociada una seccion "Mi apunte" al final de la vista de detalle. El editor usa TipTap con el paquete `StarterKit`, que incluye las siguientes capacidades de formato:

### Atajos de teclado disponibles

| Formato         | Atajo                        |
|-----------------|------------------------------|
| Negrita         | Ctrl + B (o Cmd + B en Mac)  |
| Cursiva         | Ctrl + I (o Cmd + I en Mac)  |
| Encabezado H1   | Escribir `#` + espacio       |
| Encabezado H2   | Escribir `##` + espacio      |
| Encabezado H3   | Escribir `###` + espacio     |
| Lista de puntos | Escribir `-` o `*` + espacio |
| Codigo en linea | Rodear con comillas inversas  |
| Bloque de codigo| Escribir ` ``` ` + Enter     |
| Linea horizontal| Escribir `---` + Enter       |

### Pasos para guardar un apunte

1. Haz clic dentro del area de edicion con borde gris oscuro.
2. Escribe o formatea tu apunte usando los atajos descritos arriba.
3. Cuando hayas terminado, pulsa el boton **Guardar Apunte** en la esquina inferior derecha.
4. Aparece una notificacion en la parte inferior derecha de la pantalla con el texto "Apunte guardado correctamente".
5. Si ocurre un error al guardar, la notificacion muestra "No se pudo guardar el apunte".

El boton **Guardar Apunte** permanece deshabilitado mientras el editor aun esta cargando la nota existente (estado de inicializacion).

### Persistencia de los apuntes

Los apuntes se almacenan localmente en el navegador usando SQLite (via WebAssembly) con la clave `cinesearch_db` en `localStorage`. Si limpias los datos del navegador o usas un navegador diferente, los apuntes no estaran disponibles.

---

## Como volver a los resultados de busqueda

En la parte superior de la vista de detalle hay un boton con icono de flecha y el texto **"Volver a resultados"**.

Al hacer clic:
- Se limpia el detalle de la pelicula activa.
- Se vuelve a la pantalla principal mostrando los resultados de la ultima busqueda realizada en la sesion actual.

Los resultados de busqueda se mantienen en memoria durante la sesion. Si recargas la pagina del navegador, tendras que realizar la busqueda de nuevo.

---

## Preguntas frecuentes

### ¿Por que no aparece ningun resultado al buscar?

Hay dos causas frecuentes:

1. **La API key no esta configurada**: si `VITE_OMDB_API_KEY` no existe o esta vacia en el archivo `.env`, la funcion `searchMovies` en `src/services/omdb.ts` devuelve inmediatamente un array vacio sin hacer ningun pedido a la red. Verifica que el archivo `.env` existe en la raiz del proyecto y contiene la clave correcta.

2. **La pelicula no existe en OMDb**: OMDb tiene una cobertura amplia pero no exhaustiva. Prueba con el titulo en ingles o con diferentes terminos de busqueda.

### ¿Mis apuntes se sincronizan entre dispositivos?

No. Los apuntes se guardan exclusivamente en el `localStorage` del navegador donde se escribieron, bajo la clave `cinesearch_db`. No existe sincronizacion en la nube ni entre dispositivos. Para transferir apuntes habria que exportar manualmente el valor de esa clave desde las herramientas de desarrollador del navegador.

### ¿Que pasa si cierro el navegador con un apunte sin guardar?

El contenido que no haya sido guardado con el boton **Guardar Apunte** se pierde. El editor no guarda automaticamente el contenido al cerrar la pestaña. Es recomendable pulsar el boton de guardado antes de navegar a otra pelicula o cerrar la aplicacion.

### ¿Cuanto espacio ocupan los apuntes en el navegador?

Los apuntes se almacenan como JSON serializado en la tabla `movie_notes` dentro de la base de datos SQLite, que a su vez se guarda en `localStorage` en formato Base64. El limite de `localStorage` es de aproximadamente 5 MB por origen. Para un uso personal normal con decenas o centenares de apuntes de texto, este limite no deberia alcanzarse. Si el guardado falla de forma inesperada, puede indicar que el almacenamiento esta lleno.
