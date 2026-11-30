# MixDj Web — reproductor integrado v0.3.0

## Cambios
- La sección Música en línea aparece dentro de la página; ya no abre pestañas externas.
- Los enlaces directos HTTP/HTTPS de audio compatibles se agregan a la cola del reproductor principal.
- Archivos locales y pistas remotas comparten play/pausa, anterior/siguiente, progreso, volumen y presentación de la locutora.
- Videos permitidos de YouTube se muestran dentro de MixDj mediante el reproductor oficial incrustado.

## Instalación
Reemplaza `app.js`, `online-music.js` y `sw.js` en la raíz del repositorio `Giep-188/mixdj-web`, rama `main`. Mantén en `index.html` el elemento `<audio id="audio" preload="metadata"></audio>` y los scripts en este orden: `app.js` y después `online-music.js`.

## Límites
Una URL debe apuntar directamente a un archivo o flujo de audio compatible; una página web o un enlace de YouTube no es una URL directa de audio. Algunos servidores bloquean la reproducción, requieren autenticación o usan formatos incompatibles. YouTube utiliza su reproductor oficial incrustado; no se extrae ni descarga su audio ni se eluden restricciones. Esta versión aún no incluye un catálogo universal tipo Spotify; eso requiere proveedores autorizados, APIs, claves y, según el caso, licencias.

## Prueba
Tras subir los archivos y esperar la publicación de Pages, abre la web, agrega una URL directa de audio autorizada y comprueba el reproductor inferior. También prueba un video que permita inserción de YouTube.
