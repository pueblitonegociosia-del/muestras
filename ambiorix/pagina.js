const $ = s => document.querySelector(s);
/* Cachorros */
function pintar(lista) {
  const L = $('#lista');
  L.replaceChildren(...lista.map(c => {
    const res = c.estado === 'reservado';
    const url = location.origin + location.pathname + '#c-' + c.id;
    const texto = c.raza + ' ' + (c.sexo === 'Hembra' ? 'hembra' : 'macho') + ', ' + edad(c.nacio) + (c.precio ? ', ' + dinero(c.precio) : '');
    const img = el('img', { src: CACHORROS_FOTO(c.foto), alt: c.raza + ' ' + c.sexo.toLowerCase(), loading: 'lazy', referrerPolicy: 'no-referrer' });
    const comp = el('button', { className: 'btn sec', type: 'button', textContent: 'Compartir' });
    comp.onclick = async () => {
      if (navigator.share) return navigator.share({ title: 'Cachorro en Hato Mayor', text: texto, url }).catch(() => {});
      await navigator.clipboard.writeText(texto + ' ' + url); comp.textContent = 'Copiado';
      setTimeout(() => comp.textContent = 'Compartir', 1800);
    };
    return el('article', { className: 'perro', id: 'c-' + c.id },
      el('div', { className: 'f' }, img, res ? el('span', { className: 'res', textContent: 'Reservado' }) : null),
      el('h3', {}, el('span', { textContent: c.raza }), el('b', { textContent: dinero(c.precio) })),
      el('p', { textContent: [c.sexo, edad(c.nacio), c.nota].filter(Boolean).join(' · ') }),
      el('div', { className: 'b' }, res ? null : el('a', { className: 'btn', href: waLink('Hola doctor, me interesa el cachorro ' + texto + ' que vi en su página.\n' + url), target: '_blank', rel: 'noopener', textContent: 'Lo quiero' }), comp));
  }));
  L.hidden = !lista.length; L.classList.toggle('uno', lista.length === 1); L.classList.toggle('dos', lista.length === 2);
  $('#sub').textContent = lista.length ? 'Véalos aquí y escríbale al doctor por el que le guste.' : 'Ahora mismo no hay cachorros publicados.';
  if (location.hash.startsWith('#c-')) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
function datos(d = {}) {
  if (d.semana) $('#h-semana').textContent = d.semana;
  if (d.sabado) $('#h-sabado').textContent = d.sabado;
  $('#aviso-doctor').textContent = d.aviso || ''; $('#aviso-doctor').hidden = !d.aviso;
}
let guardados = []; try { guardados = JSON.parse(localStorage.cachorros || '[]'); } catch {}
pintar(guardados);
if (window.CACHORROS_API) fetch(CACHORROS_API).then(r => r.json()).then(d => { if (d.ok) { datos(d.datos); pintar(d.cachorros); try { localStorage.cachorros = JSON.stringify(d.cachorros); } catch {} } }).catch(() => {});
$('#aviso').onsubmit = e => { e.preventDefault(); window.open(waLink('Hola doctor, estoy buscando un cachorro ' + $('#raza').value.trim() + '. ¿Me avisa cuando le llegue uno?'), '_blank', 'noopener'); };
/* Cita */
const poner = (caja, ops) => ops.forEach((o, i) => { const r = el('input', { type: 'radio', name: caja.dataset.n, value: o, checked: i === 0 }); caja.append(el('label', {}, r, el('span', { textContent: o }))); });
document.querySelectorAll('.ops[data-o]').forEach(c => poner(c, c.dataset.o.split('|')));
const dias = [], ahora = new Date(); const D = new Date(ahora);
for (let i = 0; dias.length < 5; i++, D.setDate(D.getDate() + 1)) {
  const cierra = D.getDay() === 6 ? 14 : 18;
  if (['12-25', '1-1'].includes(D.getMonth() + 1 + '-' + D.getDate()) || D.getDay() === 0 || (i === 0 && ahora.getHours() >= cierra - 1)) continue;
  const f = D.toLocaleDateString('es-DO', { weekday: 'long', day: 'numeric', month: 'short' }).replace('.', '');
  dias.push(i === 0 ? 'Hoy' : f[0].toUpperCase() + f.slice(1));
}
poner($('#dias'), dias);
const mensaje = () => {
  const v = n => document.querySelector(`input[name=${n}]:checked`).value, nom = $('#nom').value.trim(), dia = v('dia');
  const quien = { Perro: 'mi perro', Gato: 'mi gato', Ave: 'mi ave', Otro: 'mi mascota' }[v('mascota')];
  return `Hola doctor, quiero una cita para ${quien}${nom ? ' ' + nom : ''}.\nServicio: ${v('servicio')}\nDía: ${dia}`;
};
const ver = () => $('#msg').textContent = mensaje(); ver();
$('#fcita').oninput = ver;
$('#fcita').onsubmit = e => { e.preventDefault(); window.open(waLink(mensaje()), '_blank', 'noopener'); };
document.querySelectorAll('[data-serv]').forEach(a => a.onclick = () => { const i = document.querySelector(`input[name=servicio][value="${a.dataset.serv}"]`); if (i) { i.checked = true; ver(); } });
