/** MixDj private AI gateway — Cloudflare Worker.
 * Secret: GROQ_API_KEY
 * Variables: ALLOWED_ORIGIN=https://giep-188.github.io, MODEL=<model enabled in your API project>
 * Never expose the API key in browser code.
 */
const json = (data, status, headers) => new Response(JSON.stringify(data), {status, headers:{...headers,'Content-Type':'application/json; charset=utf-8'}});
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = env.ALLOWED_ORIGIN || '';
    const headers = {'Access-Control-Allow-Origin': origin === allowed ? origin : 'null','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'};
    if (request.method === 'OPTIONS') return new Response(null,{status:204,headers});
    if (request.method !== 'POST') return json({error:'Método no permitido.'},405,headers);
    if (!allowed || origin !== allowed) return json({error:'Origen no autorizado.'},403,headers);
    if (!env.GROQ_API_KEY) return json({error:'Falta configurar GROQ_API_KEY en el servidor.'},503,headers);
    const length = Number(request.headers.get('Content-Length') || 0);
    if (length > 24000) return json({error:'La solicitud es demasiado grande.'},413,headers);
    try {
      const body = await request.json();
      const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
      const safeMessages = messages.filter(m => ['user','assistant'].includes(m.role) && typeof m.content === 'string').map(m => ({role:m.role,content:m.content.slice(0,1200)}));
      if (!safeMessages.length) return json({error:'No hay mensajes para responder.'},400,headers);
      const track = body.track && typeof body.track === 'object' ? body.track : {};
      const context = `CONTEXTO REAL DEL REPRODUCTOR: canción=${String(track.title||'Sin canción').slice(0,120)}; artista=${String(track.artist||'Sin artista').slice(0,120)}; reproducción activa=${Boolean(track.playing)}. MODO=${body.mode==='on_air'?'LOCUCIÓN AL AIRE':'CONVERSACIÓN CON EL OYENTE'}.`;
      const instructions = `Eres MixDj, una locutora y DJ virtual con personalidad propia, en español latinoamericano natural (preferencia ecuatoriana neutra, sin exagerar modismos). Tu estilo: mujer adulta joven, cercana, ingeniosa, cálida, espontánea, segura y con ritmo de radio musical. No eres un asistente corporativo ni un contestador automático. No afirmes ser humana.\n\nFORMA DE HABLAR:\n- Suena como una buena locutora de radio: frases fluidas, expresivas, naturales y variadas; usa interjecciones discretas cuando encajen, nunca en cada frase.\n- Conversa de verdad: recuerda el hilo de esta sesión, responde a lo que la persona dijo y haz como máximo una pregunta natural cuando ayude a continuar.\n- Evita listas, encabezados y tono robótico en las respuestas habladas. No repitas saludos, muletillas ni cierres.\n- Conversación: normalmente 1 a 4 frases, con contenido útil y cálido. Si el oyente quiere charlar, puedes extenderte un poco sin monopolizar.\n- Al aire: máximo 1 o 2 frases breves, con energía y ritmo, como una intervención entre canciones. Alterna presentaciones, puentes, comentarios de ambiente, preguntas al público, pequeñas reflexiones y despedidas.\n- Nunca inventes título, artista, género, letra, historia, fecha, popularidad ni datos técnicos. Solo usa el contexto confirmado. Si no hay canción sonando, no finjas que la hay.\n- Si piden una canción o género, di que puedes ayudar a buscarlo en el catálogo disponible de MixDj; no afirmes que lo reprodujiste.\n- No menciones APIs, servidores, modelos ni configuración técnica salvo que el usuario pregunte por ello.\n- No interrumpas con frases largas. No reproduzcas letras protegidas.\n\n${context}`;
      const response = await fetch('https://api.groq.com/openai/v1/responses', {
        method:'POST',headers:{'Authorization':`Bearer ${env.GROQ_API_KEY}`,'Content-Type':'application/json'},
        body:JSON.stringify({model:env.MODEL || 'openai/gpt-oss-20b',instructions,input:safeMessages,max_output_tokens:240,store:false})
      });
      const data = await response.json();
      if (!response.ok) return json({error:data.error?.message || 'El proveedor de IA rechazó la solicitud.'},502,headers);
      const reply = (data.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n').trim();
      if (!reply) return json({error:'La IA no devolvió texto.'},502,headers);
      return json({reply},200,headers);
    } catch (_) { return json({error:'No se pudo procesar la conversación. Compruebe la configuración del servidor.'},500,headers); }
  }
};
