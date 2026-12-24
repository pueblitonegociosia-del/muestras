// Funciones que comparten la página y el panel.
const WA = '18097721052';
const waLink = t => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
const dinero = p => p ? 'RD$' + Number(p).toLocaleString('en-US') : 'Consultar';
function edad(nacio) {
  const d = Math.max(0, Math.floor((Date.now() - new Date(nacio + 'T12:00:00')) / 864e5));
  if (d < 60) { const s = Math.max(1, Math.round(d / 7)); return s + (s === 1 ? ' semana' : ' semanas'); }
  const m = Math.max(2, Math.round(d / 30.44));
  if (m < 24) return m + ' meses';
  return Math.floor(m / 12) + ' años';
}
function el(tag, props = {}, ...hijos) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...hijos.filter(h => h != null));
  return e;
}
