(() => {
  "use strict";
  if (document.getElementById("mixdj-online-section")) return;
  const style = document.createElement("style");
  style.textContent = `
  #mixdj-online-section{margin:34px 0;padding:24px;border:1px solid #34343d;border-radius:18px;background:#17171e;color:#f7f7f8}
  #mixdj-online-section h2{margin:4px 0 8px;font-size:26px}#mixdj-online-section p{color:#aaa;line-height:1.55;font-size:13px}
  #mixdj-online-section .online-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;margin-top:18px}
  #mixdj-online-section .online-card{padding:17px;border-radius:13px;background:#202029;border:1px solid #383842;min-width:0}
  #mixdj-online-section label{display:block;margin:12px 0 6px;font-size:12px;color:#ccc}
  #mixdj-online-section input{width:100%;box-sizing:border-box;padding:12px;border-radius:9px;border:1px solid #4a4a55;background:#292933;color:#fff}
  #mixdj-online-section button{border:0;border-radius:9px;padding:11px 14px;margin-top:10px;background:#b7f36b;color:#151712;font-weight:800;cursor:pointer}
  #mixdj-online-section .hint{font-size:11px;color:#9b9ba7}
  #mixdj-online-section .online-status{font-size:12px;min-height:18px;margin-top:12px;color:#b7f36b}
  #mixdj-yt-frame iframe{display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:12px;margin-top:12px;background:#080808}
  @media(max-width:700px){#mixdj-online-section .online-grid{grid-template-columns:1fr}#mixdj-online-section{padding:16px}}
  `;
  document.head.appendChild(style);
  const section=document.createElement("section");
  section.id="mixdj-online-section";
  section.className="section";
  section.innerHTML=`
    <span class="eyebrow">REPRODUCCIÓN EN LA WEB</span><h2>Música en línea</h2>
    <p>Agrega una fuente de audio compatible y se incorporará al reproductor principal de MixDj. No se abrirán ventanas externas.</p>
    <div class="online-grid">
      <div class="online-card"><h3>Reproducir audio en MixDj</h3>
        <label for="mixdj-audio-url">Enlace directo de audio (MP3, OGG, WAV o flujo compatible)</label>
        <input id="mixdj-audio-url" type="url" placeholder="https://servidor.com/audio.mp3">
        <label for="mixdj-audio-title">Nombre de la canción</label><input id="mixdj-audio-title" type="text" placeholder="Título de la canción">
        <label for="mixdj-audio-artist">Artista o emisora</label><input id="mixdj-audio-artist" type="text" placeholder="Artista / Radio">
        <button id="mixdj-audio-add" type="button">▶ Reproducir en MixDj</button><div class="online-status" id="mixdj-audio-status" role="status" aria-live="polite"></div>
        <p class="hint">Debe ser una URL directa al archivo o flujo de audio. Una página web de una canción o un enlace de YouTube no es una URL directa de audio.</p>
      </div>
      <div class="online-card"><h3>YouTube integrado</h3>
        <label for="mixdj-yt-url">Pega un enlace de video o su identificador</label><input id="mixdj-yt-url" type="url" placeholder="https://www.youtube.com/watch?v=...">
        <button id="mixdj-yt-play" type="button">Cargar video aquí</button><div id="mixdj-yt-frame"></div>
        <div class="online-status" id="mixdj-yt-status" role="status" aria-live="polite"></div>
        <p class="hint">Se utiliza el reproductor oficial incrustado de YouTube. Algunos videos no permiten inserción o pueden mostrar anuncios; sus controles son propios de YouTube.</p>
      </div>
    </div>`;
  const library=document.getElementById("biblioteca");
  if(library) library.insertAdjacentElement("afterend",section); else document.querySelector("main")?.appendChild(section);
  const $=id=>document.getElementById(id);
  function videoId(value){const raw=value.trim();if(/^[\w-]{11}$/.test(raw))return raw;try{const u=new URL(raw);if(u.hostname==="youtu.be")return u.pathname.split("/").filter(Boolean)[0]||"";if(["www.youtube.com","youtube.com","m.youtube.com"].includes(u.hostname)){if(u.pathname==="/watch")return u.searchParams.get("v")||"";const p=u.pathname.split("/").filter(Boolean);if(["embed","shorts","live"].includes(p[0]))return p[1]||"";}}catch{}return "";}
  $("mixdj-audio-add").addEventListener("click",()=>{let u;try{u=new URL($("mixdj-audio-url").value.trim());}catch{$("mixdj-audio-status").textContent="Introduce una URL completa y válida.";return;}if(!["http:","https:"].includes(u.protocol)){$("mixdj-audio-status").textContent="Solo se aceptan enlaces HTTP o HTTPS.";return;}if(!window.MixDjPlayer?.addExternalTrack){$("mixdj-audio-status").textContent="No se pudo conectar con el reproductor principal.";return;}window.MixDjPlayer.addExternalTrack(u.href,$("mixdj-audio-title").value.trim()||"Audio en línea",$("mixdj-audio-artist").value.trim()||"Fuente en línea");$("mixdj-audio-status").textContent="Fuente agregada a la cola y enviada al reproductor principal. Si no suena, el servidor puede no ofrecer un flujo compatible.";});
  $("mixdj-yt-play").addEventListener("click",()=>{const id=videoId($("mixdj-yt-url").value);if(!/^[\w-]{11}$/.test(id)){$("mixdj-yt-status").textContent="Enlace o identificador de YouTube no válido.";return;}const f=document.createElement("iframe");f.title="Reproductor oficial de YouTube";f.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(id)+"?autoplay=1&rel=0";f.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";f.allowFullscreen=true;$("mixdj-yt-frame").replaceChildren(f);$("mixdj-yt-status").textContent="Video cargado dentro de MixDj. La reproducción depende de los permisos del video y de YouTube.";});
})();
