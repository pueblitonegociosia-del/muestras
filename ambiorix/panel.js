const $ = s => document.querySelector(s);
let clave = '', lista = [], editando = null, fotoNueva = '';
const ver = id => ['entrar', 'casa', 'ficha'].forEach(x => $('#' + x).hidden = x !== id);
const falla = (id, t) => { $(id).textContent = t; $(id).hidden = !t; };
let reloj; const avisa = t => { $('#aviso').textContent = t; $('#aviso').hidden = false; clearTimeout(reloj); reloj = setTimeout(() => $('#aviso').hidden = true, 3500); };
async function pedir(accion, extra = {}) {
  let d;
  try {
    // text/plain evita el permiso previo del navegador que Apps Script no contesta
    const r = await fetch(CACHORROS_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ accion, clave, ...extra }) });
    d = await r.json();
  } catch { throw new Error('No hay conexión. Revise su internet y pruebe otra vez.'); }
  if (!d.ok) throw new Error(d.error);
  lista = d.cachorros; pintar();
  const x = d.datos || {}; $('#d-aviso').value = x.aviso || ''; $('#d-semana').value = x.semana || '8:00 a. m. a 6:00 p. m.'; $('#d-sabado').value = x.sabado || '8:00 a. m. a 2:00 p. m.';
}
const ocupado = async (b, texto, f) => { const t = b.textContent; b.disabled = true; b.textContent = texto; try { await f(); return true; } finally { b.disabled = false; b.textContent = t; } };
function pintar() {
  const n = lista.filter(c => c.estado !== 'vendido').length;
  $('#cuenta').textContent = n ? (n === 1 ? 'Hay 1 cachorro en la página.' : `Hay ${n} cachorros en la página.`) : 'Ahora no hay cachorros en la página.';
  $('#items').replaceChildren(...lista.map(c => {
    const b = (t, rojo, f) => { const x = el('button', { type: 'button', className: 'btn' + (rojo ? '' : ' gris'), textContent: t }); x.onclick = () => f(x); return x; };
    const est = (t, e, ok) => b(t, e === 'vendido', x => ocupado(x, 'Un momento', () => pedir('estado', { id: c.id, estado: e })).then(() => avisa(ok)).catch(err => avisa(err.message)));
    const botones = c.estado === 'vendido'
      ? [est('Volver a poner', 'disponible', 'Ya está otra vez en la página.'), b('Borrar', false, x => { if (x.dataset.si) return ocupado(x, 'Borrando', () => pedir('borrar', { id: c.id })).then(() => avisa('Borrado.')).catch(err => avisa(err.message)); x.dataset.si = 1; x.textContent = '¿Seguro? Borrar'; setTimeout(() => { delete x.dataset.si; x.textContent = 'Borrar'; }, 4000); })]
      : [est('Vendido', 'vendido', 'Listo. Ya no sale en la página.'), c.estado === 'reservado' ? est('Quitar reserva', 'disponible', 'Está disponible otra vez.') : est('Reservado', 'reservado', 'Sale como reservado.'), b('Cambiar', false, () => abrir(c)), b('Compartir', false, () => compartir(c))];
    return el('article', { className: 'item ' + c.estado }, el('img', { src: CACHORROS_FOTO(c.foto), alt: '', referrerPolicy: 'no-referrer' }),
      el('div', {}, el('h2', { textContent: c.raza }), el('p', { textContent: c.sexo + ', ' + edad(c.nacio) }), el('p', { textContent: dinero(c.precio) }), el('p', { className: 'es', textContent: { disponible: 'En la página', reservado: 'Reservado', vendido: 'Vendido, no se ve' }[c.estado] })),
      el('div', { className: 'a' }, ...botones));
  }));
}
async function compartir(c) {
  const url = new URL('./#c-' + c.id, location.href).href, text = `Cachorro ${c.raza} ${c.sexo.toLowerCase()}, ${edad(c.nacio)}. ${c.precio ? dinero(c.precio) + '. ' : ''}Hato Mayor.`;
  if (navigator.share) return navigator.share({ text, url }).catch(() => {});
  await navigator.clipboard.writeText(text + ' ' + url); avisa('Copiado. Péguelo donde quiera.');
}
function abrir(c) {
  editando = c; fotoNueva = ''; $('#ficha').reset(); falla('#e2', '');
  $('#prev').hidden = !c; if (c) {
    $('#prev').src = CACHORROS_FOTO(c.foto); $('#raza').value = c.raza; $('#precio').value = c.precio; $('#nota').value = c.nota;
    document.querySelector(`[name=sexo][value=${c.sexo}]`).checked = true;
    const [n, u] = edad(c.nacio).split(' '); const sem = u.startsWith('sem'); $('#num').value = u.startsWith('año') ? n * 12 : n; $('#uni').value = sem ? '7' : '30.44';
  }
  $('#publicar').textContent = c ? 'Guardar cambios' : 'Publicar'; ver('ficha'); scrollTo(0, 0);
}
async function achicar(archivo) {
  const url = URL.createObjectURL(archivo);
  try {
    const i = new Image(); i.src = url; await i.decode();
    const k = Math.min(1, 1200 / Math.max(i.naturalWidth, i.naturalHeight)), c = el('canvas', { width: Math.round(i.naturalWidth * k), height: Math.round(i.naturalHeight * k) });
    c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .82);
  } finally { URL.revokeObjectURL(url); }
}
$('#foto').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { fotoNueva = await achicar(f); $('#prev').src = fotoNueva; $('#prev').hidden = false; falla('#e2', ''); } catch { falla('#e2', 'Esa foto no se pudo abrir. Pruebe con otra.'); } };
$('#entrar').onsubmit = async e => {
  e.preventDefault(); clave = $('#clave').value.trim(); falla('#e1', '');
  if (!window.CACHORROS_API) return falla('#e1', 'El sistema todavía no está conectado.');
  try { await ocupado(e.submitter || $('#entrar .btn'), 'Entrando', () => pedir('entrar')); try { localStorage.clavePanel = clave; } catch {} ver('casa'); } catch (err) { falla('#e1', err.message); }
};
$('#ficha').onsubmit = async e => {
  e.preventDefault(); if (!fotoNueva && !editando) return falla('#e2', 'Falta la foto.');
  const n = new Date(Date.now() - $('#num').value * $('#uni').value * 864e5 - 432e5 * 0), dos = x => String(x).padStart(2, '0');
  let nacio = `${n.getFullYear()}-${dos(n.getMonth() + 1)}-${dos(n.getDate())}`;
  if (editando && edad(nacio) === edad(editando.nacio)) nacio = editando.nacio;
  const cachorro = { id: editando?.id, raza: $('#raza').value, sexo: document.querySelector('[name=sexo]:checked').value, nacio, precio: $('#precio').value, nota: $('#nota').value, foto: fotoNueva };
  try { await ocupado($('#publicar'), 'Subiendo', () => pedir('guardar', { cachorro })); ver('casa'); scrollTo(0, 0); avisa(editando ? 'Cambios guardados.' : 'Publicado. Ya sale en su página.'); } catch (err) { falla('#e2', err.message); }
};
$('#nuevo').onclick = () => abrir(null); $('#cancelar').onclick = () => ver('casa');
$('#fdatos').onsubmit = async e => { e.preventDefault(); const datos = { aviso: $('#d-aviso').value, semana: $('#d-semana').value, sabado: $('#d-sabado').value }; try { await ocupado(e.target.querySelector('button'), 'Guardando', () => pedir('datos', { datos })); avisa('Guardado. Ya se ve en su página.'); } catch (err) { avisa(err.message); } };
$('#fclave').onsubmit = async e => { e.preventDefault(); const nueva = $('#nueva').value; try { await pedir('clave', { nueva }); clave = nueva; try { localStorage.clavePanel = nueva; } catch {} e.target.reset(); avisa('Clave cambiada.'); } catch (err) { avisa(err.message); } };
try { clave = localStorage.clavePanel || ''; } catch {}
if (clave && window.CACHORROS_API) pedir('entrar').then(() => ver('casa')).catch(() => {});
