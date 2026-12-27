const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],P=Object.fromEntries(PRODUCTOS.map(p=>[p.id,p]));
const rd=n=>'RD$'+n.toLocaleString('en-US'),pr=p=>p.precio==null?'Precio por WhatsApp':rd(p.precio);
let c={};try{c=JSON.parse(localStorage.lopao||'{}')}catch{}for(const k in c)if(!P[k])delete c[k];
$('#muestra').hidden=!PRECIOS_DE_EJEMPLO;$('#wa').href='https://wa.me/'+WHATSAPP;
const cant=id=>`<div class="can"><button data-menos="${id}" aria-label="Quitar uno de ${P[id].nombre}">−</button><b>${c[id]}</b><button data-mas="${id}" aria-label="Agregar uno de ${P[id].nombre}">+</button></div>`;
const accion=id=>c[id]?cant(id):`<button class="mas" data-mas="${id}">Agregar</button>`;
$('#rejilla').innerHTML=PRODUCTOS.map(p=>`<article class="pro${p.ancho?' ancho':''}"><button class="f" data-ver="${p.id}" aria-label="Ver ${p.nombre}"><img src="${p.foto}" alt="${p.nombre} LOPAO" loading="lazy" width="700" height="700"></button><div class="d"><h3>${p.nombre}</h3><b class="p">${pr(p)}</b><span>${p.para}<br>${p.tam}</span></div><div data-ac="${p.id}"></div></article>`).join('');
$('#ops').innerHTML=NECESIDADES.map(n=>`<button data-ne="${n.id}" aria-pressed="false">${n.t}</button>`).join('');
let ne='seco';
function reco(){const n=NECESIDADES.find(x=>x.id===ne);$$('[data-ne]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ne===ne));$('#reco').innerHTML=n.p.map(id=>{const p=P[id];return`<div class="rec"><img src="${p.foto}" alt=""><div><h3>${p.nombre}</h3><p>${p.para}</p></div><b class="p">${pr(p)}</b></div>`}).join('')+`<button class="btn" data-lote="${n.p}">${n.p.length>1?'Agregar estos '+n.p.length:'Agregar el kit'}</button>`}
function pinta(){const ids=Object.keys(c),n=ids.reduce((s,k)=>s+c[k],0),falta=ids.some(k=>P[k].precio==null),t=ids.reduce((s,k)=>s+c[k]*(P[k].precio||0),0);
try{localStorage.lopao=JSON.stringify(c)}catch{}
$('#n').textContent=n;$$('[data-ac]').forEach(d=>d.innerHTML=accion(d.dataset.ac));
$('#flota').hidden=!n;$('#flota').innerHTML=`<span>Ver mi pedido (${n})</span><span>${falta?'':rd(t)}</span>`;
$('#lista').innerHTML=n?ids.map(k=>`<div class="li"><img src="${P[k].foto}" alt=""><div><h3>${P[k].nombre}</h3><p>${pr(P[k])}</p></div>${cant(k)}</div>`).join(''):'<div class="vacio"><p>Todavía no has agregado productos.</p><button class="btn" data-cierra>Ver productos</button></div>';
$('#datos').hidden=!n;$('#total').textContent=falta?'Por WhatsApp':rd(t);return{ids,t,falta}}
let tt;function toast(x){const e=$('#toast');e.textContent=x;e.classList.add('si');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('si'),1600)}
function suma(ids){ids.forEach(i=>c[i]=(c[i]||0)+1);pinta();const b=$('#n');b.classList.remove('pum');void b.offsetWidth;b.classList.add('pum')}
function ver(id){const p=P[id];$('#ficha').innerHTML=`<div class="fi"><img src="${p.foto}" alt="${p.nombre} LOPAO"><div><button class="x" data-cierra aria-label="Cerrar">×</button><h2>${p.nombre}</h2><p class="g">${p.linea} · ${p.tam}</p><p class="pr">${pr(p)}</p><p>${p.texto}</p>${p.lleva.length?`<div><h3>${id==='kit'?'Trae':'Lleva'}</h3><ul>${p.lleva.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:''}<p class="g">${p.paso}</p><div class="ac" data-ac="${id}">${accion(id)}</div></div></div>`;if(!$('#ficha').open)$('#ficha').showModal()}
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(e.target.tagName==='DIALOG'){e.target.close();return}if(!b)return;const d=b.dataset;
if(d.mas){const nuevo=!c[d.mas];suma([d.mas]);if(nuevo&&!$('#pedido').open)toast('Agregado a tu pedido');const dl=b.closest('dialog');(dl||document).querySelector?.(`[data-mas="${d.mas}"]`)?.focus({preventScroll:true})}
else if(d.menos){if(--c[d.menos]<=0)delete c[d.menos];pinta()}
else if(d.lote){suma(d.lote.split(','));$('#pedido').showModal()}
else if(d.ver)ver(d.ver);else if(d.ne){ne=d.ne;reco()}
else if('abre'in d){pinta();$('#pedido').showModal()}
else if('cierra'in d)b.closest('dialog').close()});
$('#combo').onclick=()=>{suma(['shampoo','mascarilla','leavein']);$('#pedido').showModal()};
const local=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),val=n=>$(`[name=${n}]:checked`).value;
$('#fecha').min=local(new Date());$('#fecha').value=local(new Date(Date.now()+864e5));
$('#datos').addEventListener('change',()=>{$('#dia').hidden=val('cuando')!=='fecha';const en=val('modo')==='Envío';$('#ldir').hidden=!en;$('#envio').hidden=!en;if(!en)$('#e2').hidden=true});
function mensaje(){const{ids,t,falta}=pinta();const f=val('cuando')==='fecha'?new Date($('#fecha').value+'T12:00').toLocaleDateString('es-DO',{weekday:'long',day:'numeric',month:'long'})+', en la '+$('#hora').value.toLowerCase():'Lo antes posible';
return['Hola LOPAO, quiero hacer este pedido:','',...ids.map(k=>`• ${c[k]} x ${P[k].nombre} (${P[k].tam})${P[k].precio==null?'':': '+rd(c[k]*P[k].precio)}`),'',falta?'Total: por confirmar':'Total: '+rd(t)+(val('modo')==='Envío'?' + envío':''),'Para cuándo: '+f,'Entrega: '+val('modo')+(val('modo')==='Envío'?' a '+$('#dir').value.trim():''),'Nombre: '+$('#nombre').value.trim(),...($('#nota').value.trim()?['Nota: '+$('#nota').value.trim()]:[])].join('\n')}
$('#datos').onsubmit=e=>{e.preventDefault();const a=!$('#nombre').value.trim(),b=val('modo')==='Envío'&&!$('#dir').value.trim();$('#e1').hidden=!a;$('#e2').hidden=!b;if(a||b){$(a?'#nombre':'#dir').focus();return}
if(val('cuando')==='fecha'&&(!$('#fecha').value||$('#fecha').value<$('#fecha').min)){$('#fecha').focus();return}
open('https://wa.me/'+WHATSAPP+'?text='+encodeURIComponent(mensaje()),'_blank','noopener')};
reco();pinta();
