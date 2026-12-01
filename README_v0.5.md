# MixDj Web — conexión de locutora IA (beta 0.5)

Esta actualización conecta el panel conversacional existente con un servicio de IA mediante un Cloudflare Worker. Incluye instrucciones de locución más naturales, memoria temporal de la conversación en el navegador y comentarios al aire opcionales. Al hablar, reduce temporalmente el volumen de la música y luego lo restaura.

## Lo que sí hace esta beta
- Conversación generativa mediante la API configurada en el Worker.
- Contexto temporal de los últimos mensajes de esta sesión.
- Contexto de la canción y del estado del reproductor.
- Comentarios automáticos opcionales cada 8–15 minutos mientras se reproduce audio.
- Voz sintetizada por el navegador/dispositivo (la naturalidad depende de las voces instaladas).
- Atenuación temporal de la música durante la locución.

## Lo que todavía no hace
- No tiene voz neural propia ni clonación de voz: utiliza SpeechSynthesis del navegador.
- No controla una mezcla profesional ni hace crossfade de audio.
- No tiene catálogo completo comercial. Audius ofrece un catálogo abierto/independiente y no sustituye licencias de Spotify o sellos.
- No mantiene memoria personal permanente entre sesiones.

## Archivos e instalación en GitHub móvil
1. En `Giep-188/mixdj-web`, abre `Add file` → `Upload files`.
2. Sube `ai-dialog.js` a la raíz del repositorio (la misma carpeta donde están `app.js` y `online-music.js`).
3. Abre `worker.js` de esta carpeta local y copia su contenido. En Cloudflare Dashboard crea un Worker y pega ese código.
4. En Settings → Variables and Secrets del Worker, crea el secreto `OPENAI_API_KEY` con una clave de tu proyecto de OpenAI API. No la pegues en GitHub ni en MixDj.
5. Crea la variable de texto `ALLOWED_ORIGIN` con el valor exacto `https://giep-188.github.io`. Crea `MODEL` con un modelo habilitado en tu proyecto de API. El valor predeterminado del código es `gpt-6.2-astra`, pero puede que tu cuenta API no tenga acceso a ese modelo; configúralo según disponibilidad.
6. Despliega el Worker. Copia su URL pública.
7. En GitHub abre `sw.js` y reemplaza su contenido por el `sw.js` de esta carpeta.
8. En GitHub abre `index.html` y agrega esta línea inmediatamente después de `<script src="online-music.js"></script>` y antes de `</body>`:

```html
<script src="ai-dialog.js"></script>
```

9. Guarda los cambios y espera a que GitHub Pages termine de desplegar.
10. Abre MixDj, baja a `Converse con MixDj`, pega la URL del Worker terminada en `/api/chat` en el campo de conexión y pulsa `Guardar`.
11. Escribe un mensaje y prueba el micrófono si tu navegador permite reconocimiento de voz. Activa la casilla de comentarios espontáneos para permitir intervenciones durante la reproducción.

## Importante
- La API de OpenAI se factura por separado; una suscripción ChatGPT no incluye saldo de API.
- Configura límites de gasto y monitoriza el uso de tu proyecto API.
- `ALLOWED_ORIGIN` ayuda a limitar el uso desde el navegador, pero no es autenticación suficiente frente a llamadas externas. Antes de abrir el servicio al público, añade control de abuso/rate limiting y autenticación.
- La voz todavía depende de Android/Chrome y de las voces instaladas. Para que suene realmente como una locutora profesional, la siguiente etapa será integrar voz neural generada desde servidor y controlar sus pausas, énfasis y mezcla.
- No reemplaces todo `index.html`: conserva la página actual y añade únicamente el script indicado.

## Estado de verificación
JavaScript revisado sintácticamente. No se ha desplegado el Worker ni se ha probado una llamada real porque requiere tu clave API y tu cuenta Cloudflare. Esta carpeta no modifica por sí sola el repositorio ni publica la web.
