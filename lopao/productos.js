// AQUÍ SE CAMBIAN LOS PRECIOS. Ponga el número sin comas; null = "Precio por WhatsApp".
const PRECIOS_DE_EJEMPLO = true; // poner false cuando estén los precios reales
const WHATSAPP = '18495300847';
const PRODUCTOS = [
  { id:'shampoo', nombre:'Shampoo Nourishclean', linea:'Hydranourish', tam:'473 ml · 16 oz', foto:'shampoo.webp', precio:1000,
    para:'Limpia sin resecar', sirve:['seco','grasa'],
    texto:'Retira los residuos y el exceso de grasa mientras hidrata desde la raíz.', lleva:['Colágeno','Biotina','Salvado de arroz'], paso:'Paso 1: lavado' },
  { id:'mascarilla', nombre:'Mascarilla Nutritiva', linea:'Hydranourish', tam:'473 ml · 16 oz', foto:'mascarilla.webp', precio:1000,
    para:'Suaviza y desenreda', sirve:['seco','maltratado'],
    texto:'Nutre a profundidad y deja el cabello suave, manejable y con brillo. Se puede mezclar con Nutriblend.', lleva:[], paso:'Paso 2: tratamiento' },
  { id:'leavein', nombre:'Leave-in Acondicionador', linea:'Hydranourish', tam:'177 ml · 6 oz', foto:'leavein.webp', precio:1000,
    para:'Controla el frizz', sirve:['frizz','seco'],
    texto:'Sella, protege del calor y mantiene el frizz bajo control todo el día. No se enjuaga.', lleva:['Proteína láctea hidrolizada','Aceite de semilla de algodón','Vitamina E','Aceite de oliva'], paso:'Paso 3: sellado' },
  { id:'nutriblend', nombre:'Nutriblend', linea:'Hydranourish', tam:'50 ml · 1.69 oz', foto:'nutriblend.webp', precio:1000,
    para:'Botox capilar en casa', sirve:['maltratado','frizz','seco'],
    texto:'Dosis de nutrición y reparación para el cabello seco, opaco o maltratado.', lleva:['Óleo de jojoba','Proteína hidrolizada','Extracto de lino'], paso:'Tratamiento intensivo' },
  { id:'gotero', nombre:'Gotero Fibrasforte', linea:'Crecimiento', tam:'118 ml · 4 oz', foto:'gotero.webp', precio:1000,
    para:'Fortalece la raíz', sirve:['caida'],
    texto:'Fortalece la hebra, promueve el crecimiento y ayuda a disminuir la caída.', lleva:['Biotina','Extracto de aloe vera','Provitamina B5'], paso:'Uso en la raíz' },
  { id:'serum', nombre:'Sérum Radiance', linea:'Brillo', tam:'59 ml · 2 oz', foto:'serum.webp', precio:1000,
    para:'Para todo tipo de cabello', sirve:['frizz'],
    texto:'El toque final para un cabello radiante.', lleva:[], paso:'Toque final' },
  { id:'kit', nombre:'Kit Hydranourish de viaje', linea:'Kit completo', tam:'4 productos, tamaño viaje', foto:'kit.webp', precio:1000, ancho:true,
    para:'Para probar, viajar o regalar', sirve:['seco','viaje'],
    texto:'La rutina completa en su caja: shampoo, mascarilla, leave-in y Nutriblend.', lleva:['Shampoo Nourishclean','Mascarilla Nutritiva','Leave-in','Nutriblend'], paso:'Rutina completa' }
];
const NECESIDADES = [
  { id:'seco', t:'Lo siento seco y sin brillo', p:['shampoo','mascarilla','leavein'] },
  { id:'frizz', t:'Tengo mucho frizz', p:['leavein','nutriblend','serum'] },
  { id:'maltratado', t:'Está maltratado', p:['nutriblend','mascarilla','leavein'] },
  { id:'caida', t:'Se me cae mucho', p:['gotero','shampoo'] },
  { id:'viaje', t:'Quiero probar o regalar', p:['kit'] }
];
