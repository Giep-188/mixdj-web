/* MixDj AI DJ conversation bridge v0.5.0
 * Connects the web UI to a private Cloudflare Worker. Never place API keys here.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const panel = $('mixdj-dialog');
  if (!panel || panel.dataset.aiBridge === 'ready') return;
  panel.dataset.aiBridge = 'ready';

  const config = document.createElement('div');
  config.className = 'mixdj-ai-config';
  config.style.cssText = 'margin:12px 0;padding:12px;border:1px solid #42424d;border-radius:10px;background:#191921';
  config.innerHTML = '<label for="mixdj-ai-endpoint" style="display:block;font-size:12px;margin-bottom:7px">Conexión segura de IA (URL del servidor)</label><div style="display:flex;gap:8px;flex-wrap:wrap"><input id="mixdj-ai-endpoint" type="url" placeholder="https://tu-worker.workers.dev/api/chat" style="flex:1;min-width:190px;padding:10px;border-radius:8px;border:1px solid #454550;background:#252530;color:white"><button id="mixdj-ai-save" type="button">Guardar</button></div><small id="mixdj-ai-state" style="display:block;color:#aaa;margin-top:7px">La IA generativa requiere configurar un servidor privado. La clave nunca se introduce en esta página.</small>';
  panel.insertBefore(config, panel.querySelector('.dialog-controls'));
  const endpoint = $('mixdj-ai-endpoint'), state = $('mixdj-ai-state');
  const DEFAULT_AI_ENDPOINT = 'https://mixdj-ai-api.galo0983205507.workers.dev/api/chat';
  endpoint.value = localStorage.getItem('mixdj.ai.endpoint') || DEFAULT_AI_ENDPOINT;
  $('mixdj-ai-save').onclick = () => {
    const v = endpoint.value.trim();
    if (v && !/^https:\/\//i.test(v)) { state.textContent = 'Use una dirección HTTPS segura.'; return; }
    localStorage.setItem('mixdj.ai.endpoint', v); state.textContent = v ? 'Dirección guardada en este dispositivo.' : 'Conexión de IA sin configurar.';
  };

  const log = $('mixdj-dialog-log'), input = $('mixdj-dialog-input'), send = $('mixdj-dialog-send');
  const history = [];
  // Session context only: no personal profile is sent or stored by this script.
  const MAX_HISTORY = 12;
  function addLine(who, text) {
    const p = document.createElement('p'); p.textContent = who + ': ' + text; log.append(p); log.scrollTop = log.scrollHeight;
  }
  function currentTrack() {
    return { title: $('nowTitle')?.textContent || 'Sin canción', artist: $('nowArtist')?.textContent || 'Sin artista', playing: document.getElementById('audio') ? !document.getElementById('audio').paused : false };
  }
  function speak(text) {
    const audio = $('audio');
    const originalVolume = audio ? audio.volume : 1;
    if (audio && !audio.paused) audio.volume = Math.min(originalVolume, 0.22);
    const restore = () => { if (audio) audio.volume = originalVolume; };
    if (window.MixDjPlayer?.speak) {
      window.MixDjPlayer.speak(text, true);
      if ('speechSynthesis' in window) {
        const check = () => { if (!speechSynthesis.speaking && !speechSynthesis.pending) restore(); else setTimeout(check, 250); };
        setTimeout(check, 300);
      } else restore();
    } else if ('speechSynthesis' in window) {
      speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'es-419';
      u.onend = restore; u.onerror = restore; speechSynthesis.speak(u);
    } else restore();
  }
  async function sendToAI(raw) {
    const message = raw.trim(); if (!message) return;
    addLine('Usted', message); input.value = ''; send.disabled = true; send.textContent = '…'; state.textContent = 'MixDj está pensando…';
    const url = localStorage.getItem('mixdj.ai.endpoint') || endpoint.value.trim() || DEFAULT_AI_ENDPOINT;
    if (!url) { addLine('MixDj', 'Puedo conversar con usted, pero mi conexión de inteligencia artificial aún no está configurada. Primero hay que publicar el servidor seguro.'); state.textContent = 'Falta configurar el servidor seguro de IA.'; send.disabled = false; send.textContent = 'Enviar'; return; }
    history.push({ role: 'user', content: message });
    try {
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-MAX_HISTORY), track: currentTrack(), mode: 'conversation' }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.error || 'Error del servidor (' + res.status + ')');
      const answer = String(data.reply || '').trim(); if (!answer) throw new Error('El servidor no devolvió una respuesta.');
      history.push({ role: 'assistant', content: answer }); if (history.length > MAX_HISTORY) history.splice(0, history.length - MAX_HISTORY); addLine('MixDj', answer); speak(answer); state.textContent = 'Conversación conectada a IA generativa.';
    } catch (e) {
      history.pop(); addLine('MixDj', 'No pude conectar con mi servicio de conversación. Revise la dirección del servidor y vuelva a intentarlo.'); state.textContent = 'Error de conexión: ' + e.message;
    } finally { send.disabled = false; send.textContent = 'Enviar'; }
  }
  send.onclick = () => sendToAI(input.value);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); sendToAI(input.value); } });
  const mic = $('mixdj-dialog-mic');
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR && mic) {
    const recognition = new SR(); recognition.lang = 'es-EC'; recognition.interimResults = false; recognition.maxAlternatives = 1;
    mic.onclick = () => { try { recognition.start(); state.textContent = 'Escuchando…'; } catch (_) { state.textContent = 'El micrófono ya está activo.'; } };
    recognition.onresult = e => sendToAI(e.results[0][0].transcript);
    recognition.onerror = () => { state.textContent = 'No se pudo acceder al micrófono. Puede escribir.'; };
  }
  // Periodic DJ comments are opt-in and only run while audio is playing.
  // Speech ducks the music briefly and restores the previous volume afterwards.
  let timer = null;
  const auto = document.createElement('label'); auto.style.cssText = 'display:flex;gap:8px;align-items:center;margin-top:12px;font-size:12px;color:#ddd';
  auto.innerHTML = '<input id="mixdj-auto-dj" type="checkbox"> Permitir comentarios espontáneos de la locutora (cada 8–15 minutos)';
  panel.append(auto);
  const autoCheck = auto.querySelector('input');
  autoCheck.checked = localStorage.getItem('mixdj.ai.auto') === '1';
  function stopTimer() { if (timer) clearTimeout(timer); timer = null; }
  function schedule() {
    stopTimer(); if (!autoCheck.checked) return;
    const audio = $('audio'); if (!audio || audio.paused || audio.ended) { timer = setTimeout(schedule, 30000); return; }
    timer = setTimeout(async () => {
      const url = localStorage.getItem('mixdj.ai.endpoint') || endpoint.value.trim();
      if (url && autoCheck.checked && !audio.paused) {
        try {
          const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: [{ role: 'user', content: 'Haz una intervención radial espontánea, breve y natural. Comenta el momento musical sin inventar información. No repitas una presentación anterior.' }], track: currentTrack(), mode: 'on_air' }) });
          const data = await res.json(); if (res.ok && data.reply && !audio.paused) { addLine('MixDj al aire', data.reply); speak(data.reply); }
        } catch (_) { /* no interrumpir la música por fallos de red */ }
      }
      schedule();
    }, 8 * 60 * 1000 + Math.floor(Math.random() * 7 * 60 * 1000));
  }
  autoCheck.onchange = () => { localStorage.setItem('mixdj.ai.auto', autoCheck.checked ? '1' : '0'); schedule(); };
  $('audio')?.addEventListener('play', schedule); $('audio')?.addEventListener('pause', stopTimer); $('audio')?.addEventListener('ended', stopTimer);
})();
