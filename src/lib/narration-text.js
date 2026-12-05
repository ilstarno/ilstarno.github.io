export function narrationChunks(){return Array.from(document.querySelectorAll('.reading h1,.reading h2,.reading h3,.reading p,.reading li')).filter(n=>!n.closest('#listen')&&!n.querySelector('a[href$=".md"]')).flatMap(n=>n.textContent.match(/[^.!?]+[.!?]*/g)||[]).map(s=>s.trim()).filter(Boolean);}
export const words=s=>s.trim().split(/\s+/).filter(Boolean).length;
