/* Sistema de reservas de DEMOSTRACIÓN — Pueblito Enterprises para Shibuya Ichiban.
   En esta muestra las reservas se guardan en el navegador (localStorage) y el panel
   se actualiza al instante en el mismo dispositivo. La versión real usa un servidor
   para que la reserva llegue al sistema del restaurante desde cualquier celular. */
(function () {
  const KEY = 'shibuya_reservas_v1';
  const DUR = 120; // minutos que se ocupa una mesa
  const ZONAS = { barra: 'Barra de sushi', salon: 'Salón', privado: 'Salón privado' };
  const MESAS = [
    { id: 'B1', zona: 'barra', cap: 2 }, { id: 'B2', zona: 'barra', cap: 2 }, { id: 'B3', zona: 'barra', cap: 2 }, { id: 'B4', zona: 'barra', cap: 2 },
    { id: 'S1', zona: 'salon', cap: 2 }, { id: 'S2', zona: 'salon', cap: 2 }, { id: 'S3', zona: 'salon', cap: 4 }, { id: 'S4', zona: 'salon', cap: 4 },
    { id: 'S5', zona: 'salon', cap: 4 }, { id: 'S6', zona: 'salon', cap: 4 }, { id: 'S7', zona: 'salon', cap: 6 }, { id: 'S8', zona: 'salon', cap: 6 },
    { id: 'P1', zona: 'privado', cap: 10 }
  ];
  const HORAS = []; for (let m = 12 * 60; m <= 22 * 60; m += 30) HORAS.push(m);

  const pad = n => String(n).padStart(2, '0');
  const hhmm = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  const aMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  const h12 = m => { let h = Math.floor(m / 60), x = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + pad(m % 60) + ' ' + x; };
  const hoy = (d = 0) => { const t = new Date(); t.setDate(t.getDate() + d); return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); };
  const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const fechaBonita = f => { const [y, m, d] = f.split('-').map(Number); const t = new Date(y, m - 1, d); return DIAS[t.getDay()] + ' ' + d + ' ' + MESES[m - 1]; };

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(l) { localStorage.setItem(KEY, JSON.stringify(l)); }
  function activas(fecha) { return load().filter(r => r.fecha === fecha && r.estado !== 'cancelada' && r.estado !== 'nollego'); }
  // Tolerancia: si el cliente no llega X minutos después de su hora, la reserva se vence sola y la mesa queda libre.
  function tolerancia(v) { if (v) localStorage.setItem(KEY + '_tol', v); return +(localStorage.getItem(KEY + '_tol') || 20); }
  function vencer() {
    const l = load(), t = new Date(), ahora = t.getHours() * 60 + t.getMinutes(), f0 = hoy(0), tol = tolerancia(); let n = 0;
    l.forEach(r => { if (r.estado === 'confirmada' && (r.fecha < f0 || (r.fecha === f0 && ahora > aMin(r.hora) + tol))) { r.estado = 'nollego'; r.vencida = Date.now(); n++; } });
    if (n) save(l); return n;
  }
  function ocupadas(fecha, min, ignorar) {
    const s = new Set();
    activas(fecha).forEach(r => { if (r.id !== ignorar && Math.abs(aMin(r.hora) - min) < DUR) s.add(r.mesa); });
    return s;
  }
  function asignar(fecha, min, personas, zona, preferida) {
    const occ = ocupadas(fecha, min);
    if (preferida) { const m = MESAS.find(x => x.id === preferida); return m && !occ.has(m.id) && m.cap >= personas ? m : null; }
    return MESAS.filter(m => (zona === 'todas' || m.zona === zona) && m.cap >= personas && !occ.has(m.id))
      .sort((a, b) => a.cap - b.cap)[0] || null;
  }
  function libres(fecha, min, personas, zona) {
    const occ = ocupadas(fecha, min);
    return MESAS.filter(m => (zona === 'todas' || m.zona === zona) && m.cap >= personas && !occ.has(m.id)).length;
  }
  // Reservas de ejemplo (marcadas "ejemplo") para hoy y mañana, para que el mapa se vea con vida.
  function sembrar() {
    const ej = [['Laura M.', 4, '20:00', 'salon', 'Aniversario'], ['Carlos P.', 2, '20:30', 'barra', ''], ['Familia Reyes', 6, '19:30', 'salon', 'Cumpleaños'],
      ['Andrea G.', 2, '21:00', 'salon', ''], ['Grupo de empresa', 8, '20:00', 'privado', 'Negocios'], ['Miguel T.', 2, '13:00', 'barra', ''], ['Paola R.', 4, '13:30', 'salon', '']];
    let l = load().filter(r => !(r.ejemplo && r.fecha < hoy(0)));
    [0, 1].forEach(d => {
      const f = hoy(d);
      if (l.some(r => r.ejemplo && r.fecha === f)) return;
      ej.forEach(([n, p, h, z, o], i) => {
        const m = asignarEn(l, f, aMin(h), p, z);
        if (m) l.push({ id: 'SHB-' + (1000 + d * 10 + i), fecha: f, hora: h, personas: p, zona: z, mesa: m.id, nombre: n, tel: '', ocasion: o, nota: '', estado: 'confirmada', creada: Date.now() - 3600e3 * (i + 1), ejemplo: true });
      });
    });
    save(l);
  }
  function asignarEn(l, f, min, p, z) {
    const occ = new Set(l.filter(r => r.fecha === f && Math.abs(aMin(r.hora) - min) < DUR).map(r => r.mesa));
    return MESAS.filter(m => m.zona === z && m.cap >= p && !occ.has(m.id)).sort((a, b) => a.cap - b.cap)[0];
  }
  function crear(d) {
    const l = load(); const m = asignar(d.fecha, aMin(d.hora), d.personas, d.zona, d.mesa);
    if (!m) return null;
    const r = { id: 'SHB-' + Math.floor(2000 + Math.random() * 7999), fecha: d.fecha, hora: d.hora, personas: d.personas, zona: m.zona, mesa: m.id,
      nombre: d.nombre, tel: d.tel, ocasion: d.ocasion, nota: d.nota, estado: 'confirmada', creada: Date.now() };
    l.push(r); save(l); localStorage.setItem(KEY + '_ultima', JSON.stringify(r)); return r;
  }
  function cambiar(id, estado) { const l = load(); const r = l.find(x => x.id === id); if (r) { r.estado = estado; save(l); } }

  // Mapa de mesas (lo usan la página y el panel)
  function mapa(cont, fecha, min, opts = {}) {
    const occ = ocupadas(fecha, min);
    const grupos = Object.keys(ZONAS).map(z => {
      const ms = MESAS.filter(m => m.zona === z).map(m => {
        const o = occ.has(m.id), sel = opts.sel === m.id, cabe = !opts.personas || m.cap >= opts.personas;
        const cls = 'sr-mesa ' + (o ? 'ocu' : sel ? 'sel' : cabe ? 'lib' : 'peq') + ' c' + m.cap;
        return `<button type="button" class="${cls}" data-m="${m.id}" ${o || !cabe ? 'disabled' : ''} title="${m.id} · ${m.cap} personas"><b>${m.id}</b><small>${m.cap}p</small></button>`;
      }).join('');
      return `<div class="sr-zona"><span>${ZONAS[z]}</span><div class="sr-mesas">${ms}</div></div>`;
    }).join('');
    cont.innerHTML = grupos + '<div class="sr-ley"><i class="lib"></i>Libre <i class="ocu"></i>Ocupada <i class="sel"></i>Tu mesa</div>';
    if (opts.onPick) cont.querySelectorAll('.sr-mesa.lib,.sr-mesa.sel').forEach(b => b.onclick = () => opts.onPick(b.dataset.m));
  }

  window.SR = { KEY, ZONAS, MESAS, HORAS, hhmm, aMin, h12, hoy, fechaBonita, load, save, activas, ocupadas, asignar, libres, crear, cambiar, mapa, sembrar, vencer, tolerancia };
  sembrar(); vencer(); setInterval(vencer, 30000);

  // ---------- Contenido que el gerente edita desde su panel ----------
  function pagina(v) { if (v) localStorage.setItem(KEY + '_pagina', JSON.stringify(v)); try { return JSON.parse(localStorage.getItem(KEY + '_pagina')) || {}; } catch (e) { return {}; } }
  window.SR.pagina = pagina;
  function aplicar() {
    if (!document.getElementById('hrs')) return; // solo en la página de clientes
    const c = pagina();
    let b = document.getElementById('sr-aviso');
    const base = document.querySelector('.muestra') ? 30 : 0, nav = document.getElementById('nav');
    if (c.aviso) {
      if (!b) { b = document.createElement('div'); b.id = 'sr-aviso'; b.style.cssText = 'position:fixed;left:0;right:0;top:' + base + 'px;height:38px;z-index:75;background:#d1308a;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;font:600 14px/1.2 Jost,system-ui,sans-serif;padding:0 14px;overflow:hidden'; document.body.prepend(b); }
      b.textContent = c.aviso;
      if (nav) nav.style.top = (base + 38) + 'px'; document.body.style.paddingTop = (base + 38) + 'px';
    } else { if (b) b.remove(); if (nav) nav.style.top = ''; document.body.style.paddingTop = ''; }
    if (c.horario) { const sp = document.querySelectorAll('#hrs span'); if (sp[1]) sp[1].textContent = c.horario; }
    if (c.wa) {
      const n = c.wa.replace(/\D/g, '').replace(/^1/, '');
      document.querySelectorAll('a[href*="wa.me/"]').forEach(a => {
        a.href = a.href.replace(/wa\.me\/\d+/, 'wa.me/1' + n);
        if (/WhatsApp\s*[\d-]+/.test(a.textContent)) a.textContent = a.textContent.replace(/[\d-]{7,}/, c.wa);
      });
    }
  }
  aplicar(); addEventListener('storage', e => { if (e.key === KEY + '_pagina') aplicar(); });

  // ---------- Puerta del personal (misma página, el cliente no la ve) ----------
  if (document.getElementById('hrs')) {
    const ft = document.querySelector('footer .wrap');
    if (ft) { const l = document.createElement('a'); l.href = '#personal'; l.textContent = 'Personal'; l.style.cssText = 'opacity:.35;font-size:12px;color:inherit;text-decoration:none'; ft.appendChild(l); }
    let ov = null;
    const abrir = () => {
      if (ov) return;
      ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;z-index:200;background:#120d13';
      ov.innerHTML = '<iframe src="shibuya-panel.html" title="Panel del personal" style="border:0;width:100%;height:100%"></iframe>' +
        '<button type="button" style="position:fixed;left:14px;bottom:14px;z-index:201;background:#ff8fcb;color:#1a0710;border:0;border-radius:12px;padding:10px 16px;font:600 13px Jost,system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.5)">← Volver a la página</button>';
      ov.querySelector('button').onclick = cerrar;
      document.body.appendChild(ov); document.documentElement.style.overflow = 'hidden';
    };
    const cerrar = () => { if (!ov) return; ov.remove(); ov = null; document.documentElement.style.overflow = ''; if (location.hash === '#personal') history.replaceState(null, '', location.pathname + location.search); };
    const ver = () => { if (location.hash === '#personal') abrir(); };
    addEventListener('hashchange', ver); ver();
    addEventListener('message', e => { if (e.origin === location.origin && e.data === 'shb-cerrar-panel') cerrar(); });
  }

  // ---------- Widget de la página ----------
  const w = document.getElementById('sr-widget');
  if (!w) return;
  const st = { fecha: hoy(0), personas: 2, zona: 'todas', hora: null, mesa: null };
  const ahoraMin = () => { const t = new Date(); return t.getHours() * 60 + t.getMinutes(); };
  w.innerHTML = `
  <div class="sr-grid">
    <div class="sr-col">
      <div class="sr-paso"><span>1</span>¿Cuándo vienes?</div>
      <div class="sr-dias" id="sr-dias"></div>
      <div class="sr-fila">
        <label>Personas<select id="sr-pers">${[1,2,3,4,5,6,7,8,9,10].map(n => `<option ${n === 2 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label>Zona<select id="sr-zona"><option value="todas">Cualquiera</option>${Object.entries(ZONAS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
      </div>
      <div class="sr-paso"><span>2</span>Elige la hora</div>
      <div class="sr-horas" id="sr-horas"></div>
      <div class="sr-paso"><span>3</span>Tu mesa <em>(opcional)</em></div>
      <div id="sr-mapa" class="sr-mapa"><p class="sr-vacio">Elige una hora para ver las mesas libres.</p></div>
    </div>
    <form class="sr-col sr-form" id="sr-form" autocomplete="on">
      <div class="sr-paso"><span>4</span>Tus datos</div>
      <div class="sr-resumen" id="sr-resumen">Elige fecha y hora.</div>
      <label>Nombre<input id="sr-nom" required placeholder="Tu nombre"></label>
      <label>Teléfono / WhatsApp<input id="sr-tel" required inputmode="tel" placeholder="809-000-0000"></label>
      <label>Ocasión<select id="sr-oca"><option value="">Ninguna</option><option>Cumpleaños</option><option>Aniversario</option><option>Negocios</option><option>Cita</option></select></label>
      <label>Nota para el restaurante<input id="sr-nota" placeholder="Alergias, silla para bebé…"></label>
      <button class="btn btn-ac sr-ok" id="sr-ok" disabled>Confirmar reserva</button>
      <p class="sr-demo">Tu reserva queda confirmada al instante. Si necesitas cambiarla, escríbenos por WhatsApp.</p>
    </form>
  </div>
  <div class="sr-conf" id="sr-conf" hidden></div>`;

  const $ = id => document.getElementById(id);
  function dias() {
    $('sr-dias').innerHTML = [0, 1, 2, 3, 4, 5, 6].map(i => { const f = hoy(i); const [n, d] = fechaBonita(f).split(' ');
      return `<button type="button" data-f="${f}" class="${f === st.fecha ? 'on' : ''}"><small>${i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : n}</small><b>${d}</b></button>`; }).join('');
    $('sr-dias').querySelectorAll('button').forEach(b => b.onclick = () => { st.fecha = b.dataset.f; st.hora = null; st.mesa = null; todo(); });
  }
  function horas() {
    const esHoy = st.fecha === hoy(0), ya = ahoraMin() + 30;
    $('sr-horas').innerHTML = HORAS.map(m => {
      const pasada = esHoy && m < ya, n = pasada ? 0 : libres(st.fecha, m, st.personas, st.zona);
      const cls = (st.hora === hhmm(m) ? 'on ' : '') + (n === 0 ? 'full' : n <= 2 ? 'poca' : '');
      return `<button type="button" data-h="${hhmm(m)}" class="${cls}" ${n === 0 ? 'disabled' : ''}>${h12(m)}${n > 0 && n <= 2 ? '<i>últimas</i>' : ''}</button>`;
    }).join('');
    $('sr-horas').querySelectorAll('button:not([disabled])').forEach(b => b.onclick = () => { st.hora = b.dataset.h; st.mesa = null; todo(); });
  }
  function verMapa() {
    if (!st.hora) return;
    mapa($('sr-mapa'), st.fecha, aMin(st.hora), { personas: st.personas, sel: st.mesa, onPick: id => { st.mesa = st.mesa === id ? null : id; todo(); } });
    const p = document.createElement('p'); p.className = 'sr-vacio';
    p.textContent = st.mesa ? 'Elegiste la mesa ' + st.mesa + '. Tócala otra vez para que el restaurante elija.' : 'Toca una mesa libre o deja que el restaurante te asigne la mejor.';
    $('sr-mapa').prepend(p);
  }
  function resumen() {
    const m = st.hora && asignar(st.fecha, aMin(st.hora), st.personas, st.zona, st.mesa);
    $('sr-resumen').innerHTML = st.hora ? `<b>${fechaBonita(st.fecha)} · ${h12(aMin(st.hora))}</b><br>${st.personas} ${st.personas == 1 ? 'persona' : 'personas'} · ${m ? (st.mesa ? 'Mesa ' + m.id : ZONAS[m.zona]) : 'sin mesa libre'}` : 'Elige fecha y hora.';
    $('sr-ok').disabled = !m;
  }
  function todo() { dias(); horas(); verMapa(); resumen(); if (!st.hora) $('sr-mapa').innerHTML = '<p class="sr-vacio">Elige una hora para ver las mesas libres.</p>'; }
  $('sr-pers').onchange = e => { st.personas = +e.target.value; st.mesa = null; todo(); };
  $('sr-zona').onchange = e => { st.zona = e.target.value; st.mesa = null; todo(); };
  $('sr-form').onsubmit = e => {
    e.preventDefault();
    const r = crear({ fecha: st.fecha, hora: st.hora, personas: st.personas, zona: st.zona, mesa: st.mesa, nombre: $('sr-nom').value.trim(), tel: $('sr-tel').value.trim(), ocasion: $('sr-oca').value, nota: $('sr-nota').value.trim() });
    if (!r) { alert('Esa mesa se acaba de ocupar. Elige otra hora o mesa.'); st.mesa = null; todo(); return; }
    $('sr-conf').hidden = false;
    $('sr-conf').innerHTML = `<div class="sr-ck">✓</div><h3>¡Reserva confirmada, ${r.nombre.split(' ')[0]}!</h3>
      <p><b>${fechaBonita(r.fecha)} · ${h12(aMin(r.hora))}</b> · ${r.personas} personas · Mesa ${r.mesa} (${ZONAS[r.zona]})</p>
      <p class="sr-cod">Código <b>${r.id}</b></p>
      <p>El restaurante ya recibió tu reserva. Te esperamos en Blue Mall, 1er nivel.</p>
      <div class="sr-bts"><button class="btn btn-ac" type="button" id="sr-otra">Hacer otra reserva</button></div>`;
    $('sr-conf').scrollIntoView({ behavior: 'smooth', block: 'center' });
    $('sr-otra').onclick = () => { $('sr-conf').hidden = true; st.hora = null; st.mesa = null; st.personas = 2; st.zona = 'todas'; $('sr-form').reset(); todo(); };
    todo();
  };
  addEventListener('storage', e => { if (e.key === KEY) todo(); });
  todo();
})();
