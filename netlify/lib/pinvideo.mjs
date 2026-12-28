// Vídeo para o Pinterest (28/12): o Pinterest recusa vídeo que não seja MP4 H.264 com áudio AAC
// ("Pinterest could not process this video"). Ele também pede pelo menos 25 quadros por segundo e 4 segundos.
// Aqui ficam só as contas (ler o que o ffmpeg diz do arquivo e montar a conversão), para dar para testar fora do Netlify.
// Quem roda o ffmpeg é netlify/functions/pinvideo-background.mjs.

// Lê a saída do "ffmpeg -i arquivo" (o ffmpeg-static não traz o ffprobe)
export function lerInfo(txt) {
  const s = String(txt || "");
  const dm = s.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  const dur = dm ? (+dm[1]) * 3600 + (+dm[2]) * 60 + parseFloat(dm[3]) : 0;
  const cont = (s.match(/Input #0,\s*([^\n]+?),\s*from/) || [])[1] || "";
  const vl = (s.match(/Stream #0:\d+[^\n]*?: Video: ([^\n]+)/) || [])[1] || "";
  const al = (s.match(/Stream #0:\d+[^\n]*?: Audio: ([^\n]+)/) || [])[1] || "";
  const vcodec = (vl.match(/^(\w+)/) || [])[1] || "";
  const pix = (vl.match(/\b(yuv\w+|nv12|rgb\w*|bgr\w*|gray\w*)\b/) || [])[1] || "";
  const wh = vl.match(/\b(\d{2,5})x(\d{2,5})\b/);
  const fpsM = vl.match(/([\d.]+)\s*fps/) || vl.match(/([\d.]+)\s*tbr/);
  const rot = (s.match(/rotation of (-?[\d.]+) degrees/) || [])[1];
  return {
    container: cont, dur: Math.round(dur * 100) / 100,
    video: vcodec, pix, w: wh ? +wh[1] : 0, h: wh ? +wh[2] : 0, fps: fpsM ? Math.round(parseFloat(fpsM[1]) * 100) / 100 : 0,
    rot: rot ? Math.round(+rot) : 0,
    audio: (al.match(/^(\w+)/) || [])[1] || "", temAudio: !!al,
  };
}

// O que está fora do que o Pinterest aceita (lista vazia = aceita como está)
export function problemas(i) {
  const p = [];
  if (!/mp4|mov/.test(i.container)) p.push("o arquivo não é MP4");
  if (i.video !== "h264") p.push(`vídeo em ${i.video || "formato desconhecido"} (o Pinterest pede H.264)`);
  if (i.video === "h264" && i.pix && i.pix !== "yuv420p") p.push(`cor em ${i.pix} (o Pinterest pede yuv420p)`);
  if (!i.temAudio) p.push("sem faixa de áudio");
  else if (i.audio !== "aac") p.push(`áudio em ${i.audio || "formato desconhecido"} (o Pinterest pede AAC)`);
  if (i.fps && i.fps < 25) p.push(`${i.fps} quadros por segundo (o Pinterest pede pelo menos 25)`);
  if (i.dur && i.dur < 4) p.push(`${i.dur} s de duração (o Pinterest pede pelo menos 4 s)`);
  return p;
}

// Argumentos do ffmpeg: sempre gera um MP4 novo, H.264 (High, yuv420p, quadros constantes) com AAC 128 kbps,
// até 1080 de largura no vertical (1920 no horizontal), "faststart" para começar a tocar antes de baixar tudo.
// Vídeo sem som ganha um áudio mudo (o Pinterest processa melhor com faixa AAC). Abaixo de 25 fps vira 30.
export function argsConversao(i, entrada, saida) {
  const fps = !i.fps || i.fps < 25 || i.fps > 60 ? 30 : null;
  const deitado = i.rot % 180 === 0 ? i.w > i.h : i.h > i.w;
  const vf = [deitado ? "scale='min(1920,iw)':-2:flags=lanczos" : "scale='min(1080,iw)':-2:flags=lanczos"];
  if (fps) vf.push("fps=" + fps);
  if (i.dur && i.dur < 4) vf.push(`tpad=stop_mode=clone:stop_duration=${Math.ceil((4.2 - i.dur) * 10) / 10}`);
  vf.push("format=yuv420p");
  const a = ["-hide_banner", "-y", "-i", entrada];
  if (!i.temAudio) a.push("-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100");
  a.push("-map", "0:v:0", "-map", i.temAudio ? "0:a:0" : "1:a:0",
    "-vf", vf.join(","), "-fps_mode", "cfr",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-maxrate", "10M", "-bufsize", "20M",
    "-profile:v", "high", "-level:v", "4.2", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "128k", "-ar", "44100", "-ac", "2");
  if (!i.temAudio) a.push("-shortest");
  if (i.dur && i.dur < 4) a.push("-t", "4.2");
  a.push("-movflags", "+faststart", "-map_metadata", "-1", saida);
  return a;
}

export const ERRO_VIDEO = /could not process this video|re-?export it as an mp4|h\.?264|n[ãa]o conseguiu processar (o|este|esse) v[ií]deo/i;
