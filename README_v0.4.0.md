# MixDj Web v0.4.0 — Catálogo y locutora interactiva (beta)

## Novedades
- Catálogo navegable conectado a la API pública de Audius: búsqueda de pistas y tendencias.
- Selección de una pista del catálogo y envío al reproductor principal de MixDj mediante su endpoint oficial de streaming.
- Conversación de locutora por texto y, si el navegador lo soporta y concede permiso, reconocimiento de voz.
- Respuestas locales por intenciones: saludos, géneros, peticiones de búsqueda y conversación básica.
- No requiere pegar URLs para buscar y reproducir pistas de Audius.

## Instalación
Reemplazar `app.js`, `online-music.js`, `sw.js` y `index.html` por los cuatro archivos de este paquete. El `index.html` mantiene el orden `app.js` y luego `online-music.js`. `sw.js` usa caché `mixdj-web-v0.4.0`.

## Importante: alcance real
- El catálogo Audius es música publicada en Audius; no equivale al catálogo comercial de Spotify o YouTube Music. Disponibilidad, derechos y reproducción dependen de cada pista y de los términos del proveedor.
- La conversación incluida es una beta local basada en reglas e intenciones; NO es todavía un modelo generativo conversacional como Livi. Para eso hace falta un backend seguro conectado a un proveedor de IA, sin exponer claves privadas en JavaScript público.
- Reconocimiento y síntesis de voz dependen del navegador, del dispositivo y de permisos. La Web Speech API no garantiza escucha permanente ni voces idénticas en todos los teléfonos.
- No incluye extracción de audio de YouTube ni acceso no autorizado a catálogos comerciales.
- La API pública se usa en modo lectura; si sus políticas o límites cambian, habrá que adaptar la integración.
