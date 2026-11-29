MIXDJ WEB — MÓDULO DE FUENTES EN LÍNEA v0.2.0

INTEGRACIÓN
1. Copia online-music.js en la raíz del repositorio, junto a index.html y app.js.
2. En index.html, antes de </body>, añade:
   <script src="online-music.js"></script>
3. En sw.js, cambia el nombre de caché a mixdj-web-v0.2.0 y añade './online-music.js' a FILES.
4. Publica los cambios en GitHub Pages y recarga la web. Si sigue apareciendo la versión anterior, cierra y vuelve a abrir la PWA o limpia los datos de sitio.

FUNCIONES
- Búsqueda: abre los resultados oficiales de YouTube en otra pestaña.
- Video: carga un video por URL/ID mediante el reproductor oficial embebido de YouTube.
- Audio directo: intenta reproducir una URL HTTP(S) compatible usando el elemento <audio> existente.

LIMITACIONES
- No es una integración con la API de YouTube Music ni habilita el catálogo premium.
- No extrae ni descarga audio de YouTube ni evita DRM/restricciones del reproductor.
- Las URL directas dependen de que el servidor entregue audio compatible y permita reproducción desde el navegador; pueden existir restricciones CORS, autenticación o bloqueo por origen.
- No se conecta todavía con BitChord. Para ello hace falta una API pública/documentada o código fuente con licencia y autorización de uso.
- Este módulo no incluye backend, cuentas, sincronización ni catálogo comercial licenciado.

ESTADO: paquete fuente experimental; no es APK y aún no está publicado en el sitio.
