const CART_KEY = "tucuprecios_cart_v1";
const CLICKS_KEY = "canuto_clicks_v1";
const FAV_STORES_KEY = "canuto_fav_stores_v1";
const GEO_KEY = "canuto_geo_v1";
const THEME_KEY = "canuto_theme_v1";

const ZONES_SMT = {
  centro: { label: "Centro SMT", lat: -26.8304, lon: -65.2038 },
  norte: { label: "Barrio Norte", lat: -26.8185, lon: -65.2035 },
  sur: { label: "Barrio Sur", lat: -26.8395, lon: -65.2070 },
  yb: { label: "Yerba Buena", lat: -26.8167, lon: -65.3167 },
};

const STORE_COORDS = {
  carrefour: [{ lat: -26.8438, lon: -65.2225 }, { lat: -26.8170, lon: -65.2910 }],
  vea: [{ lat: -26.8260, lon: -65.2060 }, { lat: -26.8175, lon: -65.2850 }],
  jumbo: [{ lat: -26.8145, lon: -65.2880 }],
  masonline: [{ lat: -26.8225, lon: -65.2420 }],
  portal_express: [{ lat: -26.8315, lon: -65.2090 }, { lat: -26.8410, lon: -65.2140 }],
  capo: [{ lat: -26.8660, lon: -65.2080 }, { lat: -26.8290, lon: -65.2160 }],
  gomezpardo: [{ lat: -26.8375, lon: -65.1950 }, { lat: -26.8160, lon: -65.2990 }],
  maxihogar: [{ lat: -26.8300, lon: -65.2055 }],
  castillo: [{ lat: -26.8312, lon: -65.2045 }],
  fravega: [{ lat: -26.8288, lon: -65.2032 }],
  cetrogar: [{ lat: -26.8294, lon: -65.2042 }, { lat: -26.8220, lon: -65.2350 }],
  naldo: [{ lat: -26.8282, lon: -65.2052 }],
  oncity: [{ lat: -26.8302, lon: -65.2036 }],
  sporting: [{ lat: -26.8298, lon: -65.2035 }, { lat: -26.8155, lon: -65.2885 }],
  sportline: [{ lat: -26.8292, lon: -65.2044 }],
  arredo: [{ lat: -26.8286, lon: -65.2038 }, { lat: -26.8152, lon: -65.2892 }],
  easy: [{ lat: -26.8150, lon: -65.2890 }],
  giacosaycia: [{ lat: -26.8260, lon: -65.2200 }],
  farmaciasdelpueblo: [{ lat: -26.8295, lon: -65.2040 }, { lat: -26.8190, lon: -65.2050 }],
  juleriaque: [{ lat: -26.8290, lon: -65.2015 }, { lat: -26.8150, lon: -65.2880 }],
  mercadolibre_tucuman: [{ lat: -26.8305, lon: -65.2060 }],
};

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getStoreDistanceInfo(storeId) {
  const coords = STORE_COORDS[storeId];
  if (!coords) return { onlineOnly: true, label: "Solo envío / Online", walk: false, km: 999 };
  if (!state.userGeo) return { onlineOnly: false, label: "", walk: false, km: 999 };
  let minKm = Infinity;
  for (const c of coords) {
    const d = haversineKm(state.userGeo.lat, state.userGeo.lon, c.lat, c.lon);
    if (d < minKm) minKm = d;
  }
  if (minKm <= 1.2) {
    const m = Math.round(minKm * 1000 / 50) * 50;
    return { onlineOnly: false, label: `A pie (${m || 100} m)`, walk: true, km: minKm };
  }
  return { onlineOnly: false, label: `${minKm.toFixed(1)} km`, walk: false, km: minKm };
}

const STORE_META = {
  carrefour: { abbr: "CF", bg: "#1d4ed8", ship: 4500, freeMin: 60000, pickupFree: true },
  vea: { abbr: "VEA", bg: "#dc2626", ship: 4500, freeMin: 65000, pickupFree: true },
  jumbo: { abbr: "JMB", bg: "#15803d", ship: 4900, freeMin: 70000, pickupFree: true },
  masonline: { abbr: "CM", bg: "#0f766e", ship: 4200, freeMin: 55000, pickupFree: true },
  portal_express: { abbr: "PRT", bg: "#0284c7", ship: 3000, freeMin: 45000, pickupFree: true },
  capo: { abbr: "CAP", bg: "#b91c1c", ship: 0, freeMin: 0, pickupFree: true },
  gomezpardo: { abbr: "GP", bg: "#b45309", ship: 0, freeMin: 0, pickupFree: true },
  maxihogar: { abbr: "MX", bg: "#1e293b", ship: 8500, freeMin: 250000, pickupFree: true },
  castillo: { abbr: "CAS", bg: "#0369a1", ship: 8500, freeMin: 250000, pickupFree: true },
  fravega: { abbr: "FRV", bg: "#6d28d9", ship: 7500, freeMin: 200000, pickupFree: true },
  cetrogar: { abbr: "CET", bg: "#dc2626", ship: 7500, freeMin: 220000, pickupFree: true },
  naldo: { abbr: "NAL", bg: "#0284c7", ship: 7500, freeMin: 220000, pickupFree: true },
  oncity: { abbr: "ONC", bg: "#2563eb", ship: 7500, freeMin: 220000, pickupFree: true },
  samsung_ar: { abbr: "SAM", bg: "#0d1321", ship: 0, freeMin: 0, pickupFree: false },
  mercadolibre_tucuman: { abbr: "ML", bg: "#ca8a04", ship: 0, freeMin: 0, pickupFree: true },
  mercadolibre_nacional: { abbr: "ML+", bg: "#0284c7", ship: 0, freeMin: 0, pickupFree: false },
  easy: { abbr: "ESY", bg: "#b91c1c", ship: 7900, freeMin: 180000, pickupFree: true },
  giacosaycia: { abbr: "GIA", bg: "#334155", ship: 5000, freeMin: 120000, pickupFree: true },
  farmaciasdelpueblo: { abbr: "FDP", bg: "#047857", ship: 2800, freeMin: 40000, pickupFree: true },
  juleriaque: { abbr: "JUL", bg: "#be185d", ship: 3500, freeMin: 80000, pickupFree: true },
  farmacity: { abbr: "FMC", bg: "#ea580c", ship: 4200, freeMin: 60000, pickupFree: false },
  pigmento: { abbr: "PIG", bg: "#db2777", ship: 4500, freeMin: 75000, pickupFree: false },
  simplicity: { abbr: "SMP", bg: "#9333ea", ship: 4200, freeMin: 60000, pickupFree: false },
  sporting: { abbr: "SPT", bg: "#dc2626", ship: 6500, freeMin: 140000, pickupFree: true },
  sportline: { abbr: "SPL", bg: "#0f172a", ship: 6500, freeMin: 150000, pickupFree: true },
  arredo: { abbr: "ARR", bg: "#0d9488", ship: 5900, freeMin: 120000, pickupFree: true },
  epic_ar: { abbr: "EPC", bg: "#111827", ship: 0, freeMin: 0, pickupFree: false },
  steam_ar: { abbr: "STM", bg: "#1b2838", ship: 0, freeMin: 0, pickupFree: false },
  gog_ar: { abbr: "GOG", bg: "#6d28d9", ship: 0, freeMin: 0, pickupFree: false },
  cuspide: { abbr: "CSP", bg: "#b91c1c", ship: 5500, freeMin: 90000, pickupFree: false },
  sbs: { abbr: "SBS", bg: "#1d4ed8", ship: 5500, freeMin: 95000, pickupFree: false },
  kelediciones: { abbr: "KEL", bg: "#0f766e", ship: 5900, freeMin: 100000, pickupFree: false },
  norauto: { abbr: "NOR", bg: "#1d4ed8", ship: 6500, freeMin: 180000, pickupFree: false },
};

const STORIES = [
  { id: "all", label: "Todas", svg: `<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>` },
  { id: "supermercados", label: "Supermercados", svg: `<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>` },
  { id: "electro", label: "Electro", svg: `<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8"/><path d="M12 18v3"/>` },
  { id: "deportes", label: "Deportes", svg: `<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>` },
  { id: "hogar", label: "Hogar", svg: `<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>` },
  { id: "farmacias", label: "Farmacias", svg: `<path d="M12 5v14"/><path d="M5 12h14"/>` },
  { id: "panales", label: "Pañales", svg: `<path d="M9 12h.01"/><path d="M15 12h.01"/><path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/>` },
  { id: "utiles", label: "Útiles", search: "cuaderno", svg: `<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>` },
  { id: "libros", label: "Libros", svg: `<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>` },
  { id: "construccion", label: "Corralones", svg: `<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>` },
  { id: "auto", label: "Auto", svg: `<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>` },
  { id: "nafta", label: "Nafta", scroll: "#utilidad", svg: `<path d="M3 22V4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v18"/><path d="M13 10h4l2 2v7a2 2 0 0 1-2 2h-1"/><path d="M6 7h4"/>` },
  { id: "comida", label: "Comida", scroll: "#utilidad", svg: `<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>` },
  { id: "viajes", label: "Viajes", scroll: "#utilidad", svg: `<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>` },
  { id: "cumpleanos", label: "Cumpleaños", scroll: "#utilidad", svg: `<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M12 7v4"/>` },
  { id: "cupones", label: "Cupones", scroll: "#cupones", svg: `<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>` },
  { id: "ocio", label: "Ocio", svg: `<line x1="6" x2="10" y1="12" y2="12"/><line x1="8" x2="8" y1="10" y2="14"/><rect width="20" height="12" x="2" y="6" rx="2"/>` },
];

const COUPONS = [
  { id: "macro", pct: 25, store: "Banco Macro", headline: "-25% en Súper", desc: "Ahorro pagando con tarjetas Macro / MODO en cadenas adheridas de Tucumán.", action: "Simular -25%" },
  { id: "modo", pct: 20, store: "MODO", headline: "-20% reintegro", desc: "Pagando con QR desde tu app bancaria en supermercados y farmacias de SMT.", action: "Simular -20%" },
  { id: "samsung", pct: 0, store: "Samsung Argentina", headline: "Cuotas + Plan Canje", desc: "Hasta 12 cuotas sin interés y entrega de equipo usado en shop.samsung.com/ar.", url: "https://shop.samsung.com/ar" },
  { id: "ml", pct: 0, store: "Mercado Libre", headline: "Perfil Canuto ML", desc: "Ofertas recomendadas, envío Full y cuotas sin interés en Mercado Libre AR.", url: "https://www.mercadolibre.com.ar/social/cu20261227160427618" },
  { id: "sol", pct: 15, store: "Tarjeta Sol", headline: "-15% local Tucumán", desc: "Descuentos y financiación en comercios y casas de electro de San Miguel de Tucumán.", action: "Simular -15%" },
  { id: "sucredito", pct: 15, store: "Sucredito", headline: "-15% en comercios", desc: "Beneficios semanales en supermercados, farmacias y corralones tucumanos.", action: "Simular -15%" },
  { id: "naranjax", pct: 10, store: "Naranja X", headline: "-10% + Plan Z", desc: "Reintegros y 3 cuotas cero interés en tiendas adheridas.", action: "Simular -10%" },
  { id: "pedidosya", pct: 0, store: "PedidosYa SMT", headline: "Hasta -30% en comida", desc: "Promos de almuerzo/cena y envío gratis en locales de San Miguel de Tucumán.", url: "https://www.pedidosya.com.ar" },
  { id: "cines", pct: 0, store: "Cines Atlas / Cinemacenter", headline: "2x1 en entradas SMT", desc: "Beneficios 2x1 con Club Bonus, Macro y días de promo en Vía 24, Monteagudo y shoppings.", url: "https://www.cineatlasweb.com.ar" },
  { id: "bus_tuc", pct: 0, store: "Buses desde Tucumán", headline: "3 a 6 cuotas s/int.", desc: "Banco Macro + MODO en Plataforma 10 (3 cuotas) y Naranja X en Central de Pasajes (hasta 6 cuotas).", url: "https://www.plataforma10.com.ar/" },
  { id: "vuelos_tuc", pct: 0, store: "Vuelos desde TUC", headline: "Flybondi · JetSMART · AR", desc: "Compará salidas desde Benjamín Matienzo (TUC → AEP/EZE/COR) y promos en cuotas sin interés.", url: "https://www.turismocity.com.ar/vuelos-desde-TUC" },
  { id: "telecom_smt", pct: 0, store: "Internet y Celular SMT", headline: "50%–80% OFF 6 meses", desc: "Fibra 300/600 Mbps y portabilidad en Claro, Personal Flow y Movistar en San Miguel de Tucumán.", url: "#telecomPanel" },
];

const UTILITIES = [
  { tag: "Nafta y GNC", title: "Descuentos en combustible en SMT", desc: "YPF Serviclub (lunes/viernes con app), Shell Box, Axion ON y reintegros con MODO / Banco Macro.", url: "https://www.ypf.com/serviclub" },
  { tag: "Comida en SMT", title: "PedidosYa y Rappi Tucumán", desc: "Promos de almuerzo/cena en Barrio Norte, Centro y Yerba Buena + reintegros con billeteras virtuales.", url: "https://www.pedidosya.com.ar" },
  { tag: "Mayoristas SMT", title: "Maxiconsumo, Diarco, Libertad y Mercofrut", desc: "Compra por bulto cerrado en aceite, yerba, azúcar y precios semanales de frutas y verduras en Circunvalación.", url: "#canasta" },
  { tag: "Cines en SMT", title: "Cines Atlas y Cinemacenter 2x1", desc: "Entradas 2x1 en Vía 24, Monteagudo y Yerba Buena con tarjetas bancarias, Personal Pay y Club Bonus.", url: "https://www.cineatlasweb.com.ar" },
  { tag: "Viajes desde TUC", title: "Vuelos baratos desde Tucumán", desc: "Compará promos y cuotas de Flybondi, JetSMART y Aerolíneas Argentinas saliendo desde Benjamín Matienzo.", url: "https://www.turismocity.com.ar/vuelos-desde-TUC" },
  { tag: "Cumpleaños", title: "Beneficios gratis en tu cumpleaños en SMT", desc: "Café Martínez, Havanna, Cines Atlas y Farmacity en San Miguel de Tucumán presentando DNI.", url: "guias/cumpleanos-gratis-tucuman.html" },
  { tag: "Ocio y Gaming", title: "Epic Games, Steam AR y GOG", desc: "Juegos gratis semanales en Epic y GOG + ofertas destacadas de Steam Argentina en el sector Ocio.", url: "#ofertas" },
];

const CALENDAR_DAYS = [
  { key: "lun", label: "Lun", promos: [
    { badge: "Nafta · -15%", title: "YPF Serviclub / App YPF", desc: "Hasta -15% pagando con Infinia desde la app YPF en estaciones de SMT." },
    { badge: "Supermercados · -25%", title: "Banco Macro / MODO", desc: "-25% con tarjetas Macro vía MODO en cadenas adheridas (tope semanal)." },
    { badge: "Local · Hasta -30%", title: "Autoservicio Capo", desc: "Ofertas semanales de folleto en almacén, carnes y lácteos." },
  ]},
  { key: "mar", label: "Mar", promos: [
    { badge: "Supermercados · -20%", title: "Vea / Jumbo / Carrefour", desc: "-20% pagando con MODO y bancos adheridos en sucursales de Tucumán." },
    { badge: "Local · -15%", title: "Tarjeta Sol Tucumán", desc: "-15% de descuento y cuotas sin interés en comercios locales de SMT." },
  ]},
  { key: "mie", label: "Mié", promos: [
    { badge: "Supermercados · -20%", title: "MODO + Bancos", desc: "-20% a -25% pagando con QR MODO en supermercados de Tucumán." },
    { badge: "Farmacias · -25%", title: "Farmacias del Pueblo", desc: "Hasta -25% y 3 a 6 cuotas s/int. en dermocosmética y perfumería." },
  ]},
  { key: "jue", label: "Jue", promos: [
    { badge: "Supermercados · -20%", title: "ChangoMás / Carrefour", desc: "-20% con billeteras virtuales y tarjetas bancarias seleccionadas." },
    { badge: "Electro · 6 a 12 cuotas", title: "Maxihogar / Castillo", desc: "Hasta 12 cuotas sin interés y -10% contado/transferencia en climatización." },
  ]},
  { key: "vie", label: "Vie", promos: [
    { badge: "Nafta · -15% / -20%", title: "YPF / Shell / Axion", desc: "Hasta -20% en combustibles con apps oficiales y reintegros bancarios." },
    { badge: "Comida · -30%", title: "PedidosYa / Rappi SMT", desc: "Hasta -30% en locales gastronómicos de Tucumán con tarjetas seleccionadas." },
  ]},
  { key: "sab", label: "Sáb", promos: [
    { badge: "Mayorista · -15%", title: "Portal / Gómez Pardo", desc: "Descuentos por bulto cerrado y promos de fin de semana en SMT." },
    { badge: "Corralones · -10% / 6 cuotas", title: "Easy / Giacosa & Cía", desc: "-10% web o hasta 6 cuotas s/int. en herramientas y construcción." },
  ]},
  { key: "dom", label: "Dom", promos: [
    { badge: "Fresco · Precios mayoristas", title: "Mercofrut y Carnicerías", desc: "Compra semanal de frutas, verduras y cortes en Zona Sur SMT." },
    { badge: "Ocio · 100% Gratis / 2x1", title: "Epic Games / Cine", desc: "Juegos gratis semanales en Epic Games (100% OFF) y 2x1 en cines." },
  ]},
];

const JS_DAY_TO_KEY = ["dom", "lun", "mar", "mie", "jue", "vie", "sab"];

const state = {
  catalog: null,
  category: "all",
  search: "",
  onlyCompared: false,
  onlySmtPickup: false,
  onlyFreeShip: false,
  mlTab: "all",
  onlyCanasta: false,
  onlyRealDeals: false,
  cartPickupOnly: false,
  selectedDay: JS_DAY_TO_KEY[new Date().getDay()],
  storeFilter: "all",
  sortBy: "popular",
  pageLimit: 24,
  promo: { id: "none", label: "Sin promo", pct: 0 },
  cart: loadJson(CART_KEY, []),
  clicks: loadJson(CLICKS_KEY, {}),
  favStores: loadJson(FAV_STORES_KEY, []),
  userGeo: loadJson(GEO_KEY, null),
};

function recordClick(productId) {
  if (!productId) return;
  state.clicks[productId] = (state.clicks[productId] || 0) + 1;
  localStorage.setItem(CLICKS_KEY, JSON.stringify(state.clicks));
  fetch("/api/clicks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: productId }),
    keepalive: true,
  }).catch(() => {});
}

async function syncGlobalClicks() {
  try {
    const resp = await fetch("/api/clicks", { cache: "no-store" });
    if (!resp.ok) return;
    const data = await resp.json();
    if (data && data.clicks && typeof data.clicks === "object") {
      for (const [id, count] of Object.entries(data.clicks)) {
        state.clicks[id] = Math.max(Number(state.clicks[id]) || 0, Number(count) || 0);
      }
      renderProducts();
    }
  } catch {
    // Static fallback (localhost / GitHub Pages)
  }
}

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
  document.getElementById("cartCount").textContent = state.cart.length;
}

function applyPromo(price) {
  if (!state.promo.pct || price === 0) return price;
  return Math.round(price * (1 - state.promo.pct / 100));
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, 3000);
}

function formatARS(value) {
  if (value === 0) return "Gratis";
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderStories() {
  const row = document.getElementById("storiesRow");
  row.innerHTML = STORIES.map((s) => {
    const active = state.category === s.id ? "active" : "";
    return `
      <button class="story-item ${active}" data-story="${s.id}" ${s.scroll ? `data-scroll="${s.scroll}"` : ""} ${s.search ? `data-story-search="${s.search}"` : ""} type="button">
        <div class="story-circle">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${s.svg}</svg>
        </div>
        <span class="story-label">${escapeHtml(s.label)}</span>
      </button>
    `;
  }).join("");
}

function renderDealCard(p) {
  const inCart = state.cart.includes(p.id);
  const bestOffer = p.offers[0];
  const effectiveBest = applyPromo(p.best_price);
  const isFree = effectiveBest === 0;
  const hasOld = p.list_max && p.list_max > p.best_price;

  let compareBlock = "";
  const headerNote = p.store_count > 1
    ? `<p class="deal-compare-note">Mejor contra todos (${p.store_count} tiendas) · Ahorrás ${formatARS(p.spread_ars)}</p>`
    : "";
  const rows = p.offers.slice(0, 4).map((o, idx) => {
    const meta = STORE_META[o.store_id] || { abbr: o.store_name.slice(0, 3).toUpperCase(), bg: "#334155", ship: 0, freeMin: 0, pickupFree: true };
    const isBest = p.store_count > 1 && idx === 0;
    const isFav = state.favStores.includes(o.store_id);
    const bestCls = isBest ? "is-best" : "";
    const tag = isBest ? " · Mejor" : (o.store_id === "capo" ? " · Folleto" : "");
    const favStar = isFav ? " ★" : "";
    const geo = getStoreDistanceInfo(o.store_id);
    const geoHtml = geo.label ? `<span class="geo-badge ${geo.walk ? "is-walk" : ""}">${escapeHtml(geo.label)}</span>` : "";
    const shipInfo = meta.ship > 0
      ? `Envío est. ${formatARS(meta.ship)}${meta.freeMin > 0 ? ` (gratis desde ${formatARS(meta.freeMin)})` : ""}${meta.pickupFree ? " · Retiro $0" : ""}`
      : (o.store_id === "capo" || o.store_id === "gomezpardo" ? "Solo compra en sucursal" : "Envío gratis / Retiro $0");
    return `
      <a class="store-compare-row ${bestCls}" data-track-click="${escapeHtml(p.id)}" href="${escapeHtml(o.url)}" target="_blank" rel="noopener noreferrer">
        <span class="store-compare-left">
          <span class="store-chip-logo" style="background:${meta.bg}">${escapeHtml(meta.abbr)}</span>
          <span>
            <strong>${escapeHtml(o.store_name)}${favStar}${tag}</strong>${geoHtml}
            <span class="store-ship-sub">${shipInfo}</span>
          </span>
        </span>
        <span class="store-compare-price">${formatARS(applyPromo(o.price))}</span>
      </a>
    `;
  }).join("");
  compareBlock = `${headerNote}<div class="store-compare-list">${rows}</div>`;
  const unitLine = p.unit_price && p.unit_label
    ? `<span class="deal-unit">(${formatARS(applyPromo(p.unit_price))} / ${p.unit_label})</span>`
    : "";
  const isFreeNacional = p.free_shipping || bestOffer?.store_id === "mercadolibre_nacional" || bestOffer?.store_id === "samsung_ar";
  const pickupLine = p.pickup_smt
    ? `<p class="deal-pickup is-smt">Retiro en SMT (sin envío)</p>`
    : isFreeNacional
      ? `<p class="deal-pickup is-smt">Envío gratis a Tucumán (nacional)</p>`
      : `<p class="deal-pickup">Envío a Tucumán / Digital</p>`;

  const trendBadge = p.price_trend === "min_14d"
    ? `<span class="deal-save">Mínimo 14 días</span>`
    : p.price_trend === "above_min"
    ? `<span class="deal-unit">Subió vs. mín. ${formatARS(p.min_14d)}</span>`
    : "";
  const clicksCount = state.clicks[p.id] || 0;
  const trackMeta = [p.history_days ? `Hoy · ${p.history_days}d` : "Hoy", clicksCount > 0 ? `${clicksCount} clic${clicksCount > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · ");

  const alt = (p.alternatives && p.alternatives[0]) || null;
  const altBox = alt
    ? `<div class="deal-alt-box">
         Alternativa similar: <strong>${escapeHtml(alt.name)}</strong> · ${formatARS(applyPromo(alt.price))} en <a class="deal-alt-link" href="${escapeHtml(alt.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(alt.store_name)}</a>
       </div>`
    : "";

  const bestMeta = STORE_META[bestOffer.store_id] || { abbr: bestOffer.store_name.slice(0, 3).toUpperCase(), bg: "#334155" };
  const thumbHtml = p.image
    ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><div class="deal-thumb-fallback" style="display:none"><span class="store-chip-logo" style="background:${bestMeta.bg}">${escapeHtml(bestMeta.abbr)}</span><span>${escapeHtml(bestOffer.store_name)}</span></div>`
    : `<div class="deal-thumb-fallback"><span class="store-chip-logo" style="background:${bestMeta.bg}">${escapeHtml(bestMeta.abbr)}</span><span>${escapeHtml(bestOffer.store_name)}</span></div>`;

  return `
    <article class="deal-card">
      <div class="deal-thumb">
        ${thumbHtml}
      </div>
      <div class="deal-body">
        <div class="deal-meta">
          <span class="deal-store">${escapeHtml(bestOffer.store_name)}</span>
          <span>${trackMeta}</span>
        </div>
        <h3 class="deal-title">${escapeHtml(p.name)}</h3>
        <div class="deal-pricing">
          <span class="deal-price ${isFree ? "is-free" : ""}">${formatARS(effectiveBest)}</span>
          ${unitLine}
          ${hasOld ? `<span class="deal-old">${formatARS(p.list_max)}</span>` : ""}
          ${p.discount_pct > 0 && !isFree ? `<span class="deal-save">-${p.discount_pct}%</span>` : ""}
          ${trendBadge}
        </div>
        ${pickupLine}
        ${compareBlock}
        ${altBox}
        <div class="deal-actions">
          <button class="btn-offer" data-open-deal="${escapeHtml(p.id)}" type="button">Ver detalle</button>
          <button class="btn-cart-mini ${inCart ? "in-cart" : ""}" data-cart-toggle="${escapeHtml(p.id)}" type="button">
            ${inCart ? "En changuito" : "+ Changuito"}
          </button>
          <button class="btn-cart-mini" data-story-png="${escapeHtml(p.id)}" type="button" title="Descargar imagen 1080×1920 para WhatsApp Status / Instagram">
            Story
          </button>
        </div>
      </div>
    </article>
  `;
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = String(text || "").split(/\s+/);
  let line = "";
  let lines = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
      lines++;
      line = words[i];
      if (lines >= maxLines - 1) {
        while (i + 1 < words.length && ctx.measureText(`${line} ${words[i + 1]}...`).width <= maxWidth) {
          i++;
          line = `${line} ${words[i]}`;
        }
        ctx.fillText(i < words.length - 1 ? `${line}...` : line, x, y);
        return y + lineHeight;
      }
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function loadImgSafe(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function generateStoryPng(p) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#0D1321";
  ctx.fillRect(0, 0, 1080, 1920);

  const logoImg = await loadImgSafe("logo-canuto.jpg");
  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(96, 110, 112, 112, 24);
    ctx.clip();
    ctx.drawImage(logoImg, 84, 98, 136, 136);
    ctx.restore();
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 52px 'Plus Jakarta Sans', Inter, sans-serif";
  ctx.fillText("Canuto", 236, 162);
  ctx.fillStyle = "#94A3B8";
  ctx.font = "500 30px Inter, sans-serif";
  ctx.fillText("San Miguel de Tucumán", 236, 206);

  ctx.fillStyle = "#38BDF8";
  ctx.beginPath();
  ctx.roundRect(96, 280, 310, 56, 28);
  ctx.fill();
  ctx.fillStyle = "#0D1321";
  ctx.font = "700 26px 'Plus Jakarta Sans', Inter, sans-serif";
  ctx.fillText("OFERTA DEL DÍA", 136, 318);

  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.roundRect(80, 380, 920, 1220, 36);
  ctx.fill();

  const prodImg = await loadImgSafe(p.image);
  if (prodImg) {
    const scale = Math.min(720 / prodImg.width, 460 / prodImg.height);
    const w = prodImg.width * scale;
    const h = prodImg.height * scale;
    ctx.drawImage(prodImg, 540 - w / 2, 440 + (460 - h) / 2, w, h);
  } else {
    ctx.fillStyle = "#F1F5F9";
    ctx.beginPath();
    ctx.roundRect(140, 460, 800, 400, 24);
    ctx.fill();
    ctx.fillStyle = "#0D1321";
    ctx.font = "700 44px 'Plus Jakarta Sans', Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(p.offers[0].store_name, 540, 675);
    ctx.textAlign = "left";
  }

  ctx.fillStyle = "#0284C7";
  ctx.font = "700 32px Inter, sans-serif";
  ctx.fillText(p.offers[0].store_name.toUpperCase(), 140, 980);

  ctx.fillStyle = "#0D1321";
  ctx.font = "700 48px 'Plus Jakarta Sans', Inter, sans-serif";
  const nextY = wrapCanvasText(ctx, p.name, 140, 1055, 800, 62, 3);

  const effectiveBest = applyPromo(p.best_price);
  ctx.fillStyle = "#0D1321";
  ctx.font = "700 96px 'Plus Jakarta Sans', Inter, sans-serif";
  ctx.fillText(formatARS(effectiveBest), 140, Math.max(nextY + 90, 1320));

  const priceY = Math.max(nextY + 150, 1385);
  if (p.list_max && p.list_max > p.best_price) {
    ctx.fillStyle = "#64748B";
    ctx.font = "500 40px Inter, sans-serif";
    ctx.fillText(`Antes ${formatARS(p.list_max)}`, 140, priceY);
  }

  const saveLabel = p.spread_ars > 0
    ? `AHORRÁS ${formatARS(p.spread_ars)} VS. OTRA TIENDA`
    : p.discount_pct > 0
    ? `${p.discount_pct}% OFF HOY`
    : "PRECIO DESTACADO EN TUCUMÁN";

  ctx.fillStyle = "#ECFDF5";
  ctx.beginPath();
  ctx.roundRect(140, priceY + 45, 760, 74, 18);
  ctx.fill();
  ctx.fillStyle = "#047857";
  ctx.font = "700 32px 'Plus Jakarta Sans', Inter, sans-serif";
  ctx.fillText(saveLabel, 172, priceY + 93);

  ctx.fillStyle = "#94A3B8";
  ctx.font = "500 30px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Compará precios todos los días en Canuto Tucumán", 540, 1730);
  ctx.fillStyle = "#38BDF8";
  ctx.font = "700 32px Inter, sans-serif";
  ctx.fillText("canuto-tucuman.pages.dev", 540, 1785);
  ctx.textAlign = "left";

  const link = document.createElement("a");
  link.download = "canuto-oferta-1080x1920.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
  showToast("Story 1080×1920 descargada para WhatsApp / Instagram");
}

function getFilteredProducts() {
  if (!state.catalog) return [];
  const q = state.search.trim().toLowerCase();

  let list = state.catalog.products.filter((p) => {
    if (state.category !== "all" && p.category !== state.category) return false;
    if (state.onlyCompared && p.store_count < 2) return false;
    if (state.onlySmtPickup && !p.pickup_smt) return false;
    if (state.onlyFreeShip && !p.free_shipping && !p.offers.some((o) => o.store_id === "mercadolibre_nacional" || o.store_id === "samsung_ar")) return false;
    if (state.onlyCanasta && !p.is_canasta) return false;
    if (state.onlyRealDeals && p.price_trend !== "min_14d" && p.spread_ars <= 0) return false;
    if (state.storeFilter !== "all" && !p.offers.some((o) => o.store_id === state.storeFilter)) return false;
    if (q) {
      const hay = `${p.name} ${p.brand} ${p.offers.map((o) => o.store_name).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return [...list].sort((a, b) => {
    if (state.sortBy === "popular") {
      const ca = state.clicks[a.id] || 0;
      const cb = state.clicks[b.id] || 0;
      if (cb !== ca) return cb - ca;
      if (state.favStores.length) {
        const fa = a.offers.some((o) => state.favStores.includes(o.store_id)) ? 1 : 0;
        const fb = b.offers.some((o) => state.favStores.includes(o.store_id)) ? 1 : 0;
        if (fb !== fa) return fb - fa;
      }
      return (b.store_count - a.store_count) || (b.spread_ars - a.spread_ars) || (b.discount_pct - a.discount_pct);
    }
    if (state.sortBy === "spread") return (b.store_count - a.store_count) || (b.spread_ars - a.spread_ars) || (b.discount_pct - a.discount_pct);
    if (state.sortBy === "unit_asc") return (a.unit_price || 99999999) - (b.unit_price || 99999999);
    if (state.sortBy === "discount") return b.discount_pct - a.discount_pct;
    if (state.sortBy === "price_asc") return a.best_price - b.best_price;
    return 0;
  });
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  const countEl = document.getElementById("resultsCount");
  const items = getFilteredProducts();
  const comparedCount = items.filter((p) => p.store_count > 1).length;

  countEl.textContent = `${items.length} ofertas en Tucumán (${comparedCount} comparadas en 2+ tiendas)${state.promo.pct ? ` · Simulando ${state.promo.label}` : ""}`;

  if (!items.length) {
    grid.innerHTML = `<div class="empty-state">No encontramos ofertas con ese filtro.</div>`;
    return;
  }

  const visible = items.slice(0, state.pageLimit);
  const remaining = items.length - visible.length;
  grid.innerHTML = visible.map(renderDealCard).join("") + (
    remaining > 0
      ? `<div class="empty-state" style="padding:18px;">
           <button class="btn-cart-mini" id="loadMoreBtn" type="button">Mostrar más ofertas (${remaining} restantes)</button>
         </div>`
      : ""
  );
}

function renderCalendar() {
  const tabs = document.getElementById("dayTabs");
  const grid = document.getElementById("calendarGrid");
  tabs.innerHTML = CALENDAR_DAYS.map((d) =>
    `<button class="day-tab ${state.selectedDay === d.key ? "active" : ""}" data-day="${d.key}" type="button">${d.label}</button>`
  ).join("");

  const current = CALENDAR_DAYS.find((d) => d.key === state.selectedDay) || CALENDAR_DAYS[0];
  grid.innerHTML = current.promos.map((pr) => `
    <div class="cal-card">
      <span class="cal-badge">${escapeHtml(pr.badge)}</span>
      <h3>${escapeHtml(pr.title)}</h3>
      <p>${escapeHtml(pr.desc)}</p>
    </div>
  `).join("");
}

function renderCanastaSection() {
  const grid = document.getElementById("canastaGrid");
  const staples = [
    { label: "Yerba Mate", kw: "yerba" },
    { label: "Aceite Girasol", kw: "aceite" },
    { label: "Leche", kw: "leche" },
    { label: "Arroz", kw: "arroz" },
    { label: "Fideos", kw: "fideo" },
    { label: "Azúcar / Harina", kw: "azucar" },
  ];

  const cards = staples.map((st) => {
    const matches = state.catalog.products
      .filter((p) => p.is_canasta && p.name.toLowerCase().includes(st.kw))
      .sort((a, b) => (a.unit_price || a.best_price) - (b.unit_price || b.best_price));
    const top = matches[0];
    if (!top) return "";
    const unitTxt = top.unit_price ? `${formatARS(top.unit_price)} / ${top.unit_label}` : formatARS(top.best_price);
    return `
      <div class="canasta-card">
        <span class="cal-badge">Canasta SMT</span>
        <h3>${escapeHtml(st.label)}</h3>
        <div class="canasta-price">${unitTxt}</div>
        <p>${escapeHtml(top.name)} · ${escapeHtml(top.offers[0].store_name)}</p>
      </div>
    `;
  }).join("");

  const mercofrutCard = `
    <div class="canasta-card">
      <span class="cal-badge">Mercofrut · Zona Sur SMT</span>
      <h3>Frutas, Verduras y Carnes</h3>
      <div class="canasta-price">Referencia mayorista</div>
      <p>Autopista Circunvalación · Puestos directos de productores y Autoservicio Capo (puedes ver sus ofertas en Folletos).</p>
    </div>
  `;

  grid.innerHTML = cards + mercofrutCard;
}

function renderSamsungSection() {
  const grid = document.getElementById("samsungGrid");
  const mlLocal = state.catalog.products.filter((p) => p.offers.some((o) => o.store_id === "mercadolibre_tucuman"));
  const mlNac = state.catalog.products.filter((p) => p.offers.some((o) => o.store_id === "mercadolibre_nacional" || o.store_id === "samsung_ar"));
  const matchTerms = (p, terms) => {
    const txt = `${p.name} ${p.query || ""}`.toLowerCase();
    return terms.some((t) => txt.includes(t));
  };
  let items = [];
  if (state.mlTab === "smt") items = mlLocal;
  else if (state.mlTab === "nacional") items = mlNac;
  else if (state.mlTab === "clima") items = state.catalog.products.filter((p) => matchTerms(p, ["aire acondicionado", "ventilador", "freidora", "pava"]));
  else if (state.mlTab === "celus") items = state.catalog.products.filter((p) => matchTerms(p, ["galaxy", "xiaomi", "auricular", "starlink", "celular"]));
  else if (state.mlTab === "skincare") items = state.catalog.products.filter((p) => matchTerms(p, ["protector solar", "serum", "sérum", "oleo", "óleo", "roche", "eucerin"]));
  else if (state.mlTab === "fitness") items = state.catalog.products.filter((p) => matchTerms(p, ["magnesio", "whey", "creatina", "proteina", "proteína"]));
  else items = [...mlLocal, ...mlNac];
  grid.innerHTML = items.length
    ? items.slice(0, 6).map(renderDealCard).join("")
    : `<div class="empty-state">No hay ofertas en esta modalidad por el momento.</div>`;
}

function renderCoupons() {
  const grid = document.getElementById("couponsGrid");
  grid.innerHTML = COUPONS.map((c) => {
    const active = state.promo.id === c.id ? "active" : "";
    const btn = c.url
      ? `<a class="btn-offer" style="margin-top:8px;height:32px;" href="${c.url}" target="_blank" rel="noopener noreferrer">Ver cupón</a>`
      : `<button class="coupon-btn" data-coupon-promo="${c.id}" data-coupon-pct="${c.pct}" data-coupon-label="${escapeHtml(c.store)} -${c.pct}%" type="button">${state.promo.id === c.id ? "Promo activa (quitar)" : c.action}</button>`;

    return `
      <div class="coupon-card ${active}">
        <div class="coupon-top">
          <span class="coupon-store">${escapeHtml(c.store)}</span>
          <span>Vigente</span>
        </div>
        <div class="coupon-headline">${escapeHtml(c.headline)}</div>
        <p class="coupon-desc">${escapeHtml(c.desc)}</p>
        ${btn}
      </div>
    `;
  }).join("");
}

function renderBusPanel() {
  const panel = document.getElementById("busPanel");
  if (!panel) return;
  panel.innerHTML = `
    <div class="fuel-card">
      <span class="cal-badge">Terminal SMT · Larga distancia</span>
      <h4>Rutas más buscadas desde Tucumán</h4>
      <ul class="fuel-list">
        <li><span><strong>Tucumán → Buenos Aires (Retiro / Dellepiane)</strong> · Flechabus, Veloz del Norte, Chevallier</span><a class="utility-link" href="https://www.plataforma10.com.ar/" target="_blank" rel="noopener noreferrer">Cotizar →</a></li>
        <li><span><strong>Tucumán → Córdoba / Rosario</strong> · Frecuencia diaria y estudiantil</span><a class="utility-link" href="https://www.centraldepasajes.com.ar/" target="_blank" rel="noopener noreferrer">Cotizar →</a></li>
        <li><span><strong>Tucumán → Salta / Jujuy / Termas</strong> · Escapadas NOA</span><a class="utility-link" href="https://www.plataforma10.com.ar/" target="_blank" rel="noopener noreferrer">Cotizar →</a></li>
      </ul>
    </div>
    <div class="fuel-card">
      <span class="cal-badge">Cuotas y promos en pasajes</span>
      <h4>Cómo pagar menos tu pasaje desde Tucumán</h4>
      <ul class="fuel-list">
        <li><span><strong>Plataforma 10 + Banco Macro / MODO</strong></span><span class="fuel-price">3 cuotas s/int.</span></li>
        <li><span><strong>Central de Pasajes + Naranja X</strong></span><span class="fuel-price">Hasta 6 cuotas</span></li>
        <li><span><strong>Comparar antes con la calculadora</strong> · Usá #calculadora-cuotas</span><a class="utility-link" href="#calculadora-cuotas">Simular →</a></li>
      </ul>
    </div>
    <div class="fuel-card">
      <span class="cal-badge">Aeropuerto TUC · Benjamín Matienzo</span>
      <h4>Vuelos baratos desde Tucumán (TUC)</h4>
      <ul class="fuel-list">
        <li><span><strong>Flybondi / JetSMART</strong> · Low-cost TUC ↔ Buenos Aires</span><a class="utility-link" href="https://www.turismocity.com.ar/vuelos-desde-TUC" target="_blank" rel="noopener noreferrer">Ver TUC →</a></li>
        <li><span><strong>Aerolíneas Argentinas</strong> · TUC ↔ AEP / COR en cuotas</span><a class="utility-link" href="https://www.aerolineas.com.ar/" target="_blank" rel="noopener noreferrer">Cuotas →</a></li>
        <li><span><strong>Alertas Flash</strong> · Promos Flybondi y JetSMART</span><a class="utility-link" href="https://flybondi.com/ar" target="_blank" rel="noopener noreferrer">Ofertas →</a></li>
      </ul>
    </div>
  `;
}

function renderTelecomPanel() {
  const panel = document.getElementById("telecomPanel");
  if (!panel) return;
  panel.innerHTML = `
    <div class="fuel-card">
      <span class="cal-badge">Fibra y Portabilidad · SMT</span>
      <h4>Claro Tucumán (FTTH + Móvil)</h4>
      <ul class="fuel-list">
        <li><span><strong>Portabilidad celular</strong> · 50% a 80% OFF x 6 meses + GB extra</span><a class="utility-link" href="https://www.claro.com.ar/" target="_blank" rel="noopener noreferrer">Ver Claro →</a></li>
        <li><span><strong>Fibra Óptica 300+ Mbps</strong> · 1° mes gratis e instalación bonificada</span><span class="fuel-price">Hasta -80%</span></li>
        <li><span><strong>Tip</strong> · Pagando con Claro Pay sumás reintegro</span><span class="fuel-price">6 meses</span></li>
      </ul>
    </div>
    <div class="fuel-card">
      <span class="cal-badge">Fibra + Flow + Personal Pay</span>
      <h4>Personal Flow en Tucumán</h4>
      <ul class="fuel-list">
        <li><span><strong>Fibra 300 / 600 Mbps</strong> · 70% a 78% OFF primeros 6 meses</span><a class="utility-link" href="https://www.personal.com.ar/" target="_blank" rel="noopener noreferrer">Ver Flow →</a></li>
        <li><span><strong>Personal Flow Full</strong> · Rebaja fija unificando línea móvil</span><span class="fuel-price">Hasta -78%</span></li>
        <li><span><strong>Personal Pay</strong> · Reintegros extra pagando factura</span><span class="fuel-price">+ WiFi Backup</span></li>
      </ul>
    </div>
    <div class="fuel-card">
      <span class="cal-badge">Fibra Simétrica · SMT</span>
      <h4>Movistar Fibra y Portabilidad</h4>
      <ul class="fuel-list">
        <li><span><strong>Fibra simétrica 300 / 600 Mbps</strong> · 1° mes sin cargo + módem</span><a class="utility-link" href="https://www.movistar.com.ar/" target="_blank" rel="noopener noreferrer">Ver Movistar →</a></li>
        <li><span><strong>Portabilidad móvil</strong> · Descuento 6 meses en abonos con factura</span><span class="fuel-price">Simétrica</span></li>
        <li><span><strong>Al mes 6</strong> · Pedí retención o portá para no pagar lista</span><span class="fuel-price">Clave SMT</span></li>
      </ul>
    </div>
  `;
}

function renderFuelPanel() {
  const panel = document.getElementById("fuelPanel");
  const fuelData = state.catalog.fuel_tucuman || {};
  const fuels = fuelData.fuels || {};
  const order = ["Nafta Súper", "Nafta Premium", "GNC", "Gas Oil Común"];
  const cards = order
    .filter((k) => fuels[k] && fuels[k].length)
    .map((fuelName) => {
      const rows = fuels[fuelName].slice(0, 3).map((st) => `
        <li>
          <span><strong>${escapeHtml(st.brand)}</strong> · ${escapeHtml(st.address)}</span>
          <span class="fuel-price">${formatARS(st.price)}</span>
        </li>
      `).join("");
      return `
        <div class="fuel-card">
          <span class="cal-badge">Surtidor SMT · ${escapeHtml(fuelData.as_of || "Oficial")}</span>
          <h3>${escapeHtml(fuelName)}</h3>
          <ul class="fuel-list">${rows}</ul>
        </div>
      `;
    });
  panel.innerHTML = cards.join("");
}

function renderUtilities() {
  const grid = document.getElementById("utilityGrid");
  grid.innerHTML = UTILITIES.map((u) => `
    <div class="utility-card">
      <span class="utility-tag">${escapeHtml(u.tag)}</span>
      <h3>${escapeHtml(u.title)}</h3>
      <p>${escapeHtml(u.desc)}</p>
      <a class="utility-link" href="${escapeHtml(u.url)}" ${u.url.startsWith("http") ? 'target="_blank" rel="noopener noreferrer"' : ""}>Explorar →</a>
    </div>
  `).join("");
}

const AR_EVENTS = [
  { tag: "Febrero / Marzo", title: "Vuelta al Cole Tucumán", desc: "Útiles, mochilas, cuadernos y zapatillas escolares comparadas en SMT.", search: "cuaderno" },
  { tag: "Mayo", title: "Hot Sale Argentina", desc: "Radar anti-inflado: verificamos con el historial de 14 días si el descuento es real.", cat: "electro" },
  { tag: "Agosto", title: "Día del Niño", desc: "Pañales, tecnología, juegos y regalos con retiro sin envío en Tucumán.", cat: "panales" },
  { tag: "Noviembre", title: "CyberMonday", desc: "Comparación en vivo entre Samsung, Mercado Libre, Frávega, Maxihogar y Castillo.", cat: "electro" },
];

function renderEventsGrid() {
  const grid = document.getElementById("eventsGrid");
  grid.innerHTML = AR_EVENTS.map((ev) => `
    <div class="utility-card">
      <span class="utility-tag">${escapeHtml(ev.tag)}</span>
      <h3>${escapeHtml(ev.title)}</h3>
      <p>${escapeHtml(ev.desc)}</p>
      <button class="coupon-btn" data-event-cat="${ev.cat || ""}" data-event-search="${ev.search || ""}" type="button">Ver productos del rubro →</button>
    </div>
  `).join("");
}

function openDealModal(productId) {
  const p = state.catalog?.products.find((x) => x.id === productId);
  if (!p) return;
  recordClick(p.id);
  const url = new URL(window.location.href);
  url.searchParams.set("p", p.id);
  window.history.replaceState({}, "", url.toString());

  document.getElementById("dealModalTitle").textContent = p.name;
  document.getElementById("dealModalSub").textContent = `${p.offers[0].store_name} · ${p.store_count} tienda${p.store_count > 1 ? "s" : ""}`;

  const rows = p.offers.map((o, idx) => {
    const meta = STORE_META[o.store_id] || { abbr: o.store_name.slice(0, 3).toUpperCase(), bg: "#334155" };
    return `
      <a class="store-compare-row ${idx === 0 && p.store_count > 1 ? "is-best" : ""}" href="${escapeHtml(o.url)}" target="_blank" rel="noopener noreferrer">
        <span class="store-compare-left">
          <span class="store-chip-logo" style="background:${meta.bg}">${escapeHtml(meta.abbr)}</span>
          <strong>${escapeHtml(o.store_name)}${idx === 0 ? " · Mejor" : ""}</strong>
        </span>
        <span class="store-compare-price">${formatARS(applyPromo(o.price))} · Ir →</span>
      </a>
    `;
  }).join("");

  const shareUrl = `${window.location.origin}${window.location.pathname}?p=${encodeURIComponent(p.id)}`;
  const waMsg = encodeURIComponent(`Mirá este precio en Canuto Tucumán: ${p.name} a ${formatARS(applyPromo(p.best_price))} -> ${shareUrl}`);

  document.getElementById("dealModalBody").innerHTML = `
    ${p.image ? `<div style="text-align:center;background:#fff;border-radius:8px;padding:12px;"><img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" style="max-height:180px;object-fit:contain;" /></div>` : ""}
    <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;">
      <span class="deal-price">${formatARS(applyPromo(p.best_price))}</span>
      ${p.list_max > p.best_price ? `<span class="deal-old">${formatARS(p.list_max)}</span>` : ""}
      ${p.spread_ars > 0 ? `<span class="deal-save">Ahorrás ${formatARS(p.spread_ars)}</span>` : ""}
    </div>
    <div class="store-compare-list">${rows}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button class="cart-btn" id="copyDealLinkBtn" data-copy-url="${escapeHtml(shareUrl)}" type="button">Copiar link del deal</button>
      <a class="btn-offer" style="flex:0;padding:0 14px;" href="https://wa.me/?text=${waMsg}" target="_blank" rel="noopener noreferrer">Compartir por WhatsApp</a>
    </div>
  `;

  document.getElementById("dealBackdrop").hidden = false;
  document.getElementById("dealModal").hidden = false;
}

function closeDealModal() {
  document.getElementById("dealBackdrop").hidden = true;
  document.getElementById("dealModal").hidden = true;
  const url = new URL(window.location.href);
  if (url.searchParams.has("p")) {
    url.searchParams.delete("p");
    window.history.replaceState({}, "", url.toString());
  }
}

function renderCuotasCalc() {
  const price = Number(document.getElementById("calcPrice")?.value || 0);
  const months = Number(document.getElementById("calcMonths")?.value || 6);
  const cashDisc = Number(document.getElementById("calcCashDisc")?.value || 0);
  const infMonthly = Number(document.getElementById("calcInf")?.value || 0) / 100;
  const out = document.getElementById("calcResult");
  if (!out || price <= 0) return;

  const cashPrice = price * (1 - cashDisc / 100);
  const cuota = price / months;
  let pvCuotas = 0;
  for (let m = 1; m <= months; m++) {
    pvCuotas += cuota / Math.pow(1 + infMonthly, m);
  }

  const diff = Math.abs(cashPrice - pvCuotas);
  const winner = pvCuotas < cashPrice
    ? `Conviene <strong>${months} cuotas sin interés</strong> de ${formatARS(cuota)}`
    : `Conviene <strong>Contado</strong> a ${formatARS(cashPrice)}`;

  out.innerHTML = `
    <p style="margin:0 0 4px;">${winner} (ahorro real estimado: <strong>${formatARS(diff)}</strong>)</p>
    <p style="margin:0;font-size:12px;color:var(--text-secondary);">Contado: ${formatARS(cashPrice)} · Valor presente real de ${months} cuotas (${(infMonthly * 100).toFixed(1)}% inf. mensual): ${formatARS(pvCuotas)}</p>
  `;
}

function renderCommunitySources() {
  const grid = document.getElementById("communityGrid");
  const list = state.catalog.community_sources || [];
  grid.innerHTML = list.map((s) => `
    <div class="utility-card">
      <span class="utility-tag">${escapeHtml(s.platform)}</span>
      <h3>${escapeHtml(s.name)}</h3>
      <p>${escapeHtml(s.focus)}</p>
      <a class="utility-link" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">Abrir fuente →</a>
    </div>
  `).join("");
}

function renderShippingSection() {
  const grid = document.getElementById("shippingGrid");
  const list = [
    { id: "portal_express", name: "Portal Distribuidora Express", delivery: "Sí, envío en SMT, YB y BRS" },
    { id: "masonline", name: "ChangoMás (MásOnline)", delivery: "Sí, envío programado en SMT" },
    { id: "carrefour", name: "Carrefour Tucumán", delivery: "Sí, envío a domicilio en SMT/YB" },
    { id: "vea", name: "Vea Tucumán", delivery: "Sí, envío a domicilio en SMT/YB" },
    { id: "jumbo", name: "Jumbo (Portal Tucumán)", delivery: "Sí, envío desde Yerba Buena" },
    { id: "capo", name: "Autoservicio Capo", delivery: "No (solo compra presencial en sucursal)" },
    { id: "farmaciasdelpueblo", name: "Farmacias del Pueblo", delivery: "Sí, envío en San Miguel de Tucumán" },
    { id: "mercadolibre_tucuman", name: "Mercado Libre (Retiro Tucumán)", delivery: "Acordar retiro gratis o motomensajería" },
    { id: "sporting", name: "Sporting Tucumán", delivery: "Sí, envío y retiro gratis en SMT / YB" },
    { id: "arredo", name: "Arredo Tucumán", delivery: "Sí, envío y retiro gratis en SMT / YB" },
  ];

  grid.innerHTML = list.map((item) => {
    const meta = STORE_META[item.id];
    const isFav = state.favStores.includes(item.id);
    const geo = getStoreDistanceInfo(item.id);
    const geoTxt = geo.label ? `<span class="geo-badge ${geo.walk ? "is-walk" : ""}">${escapeHtml(geo.label)}</span>` : "";
    const costTxt = meta.ship > 0
      ? `Envío est.: <strong>${formatARS(meta.ship)}</strong>${meta.freeMin > 0 ? ` · Gratis desde <strong>${formatARS(meta.freeMin)}</strong>` : ""}`
      : (item.id === "capo" ? "Sin envío a domicilio (solo salón)" : "Envío gratis / Retiro sin cargo");
    const pickupTxt = meta.pickupFree ? "Retiro en sucursal: <strong>$0</strong>" : "Solo envío";
    return `
      <div class="shipping-card">
        <div class="shipping-card-head">
          <span class="store-chip-logo" style="background:${meta.bg}">${escapeHtml(meta.abbr)}</span>
          <span>${escapeHtml(item.name)}${geoTxt}</span>
          <button class="fav-store-btn ${isFav ? "is-fav" : ""}" data-fav-store="${item.id}" type="button">
            ${isFav ? "★ Mi preferida" : "☆ Compro acá"}
          </button>
        </div>
        <p class="shipping-line">Envío a domicilio: <strong>${escapeHtml(item.delivery)}</strong></p>
        <p class="shipping-line">${costTxt}</p>
        <p class="shipping-line">${pickupTxt}</p>
      </div>
    `;
  }).join("");
}

function renderFlyers() {
  document.getElementById("flyerPosters").innerHTML = `
    <div class="flyer-store-card" data-flyer-store="portal_express">
      <div class="flyer-monogram" style="background:#0284c7;color:#fff;border-color:#0284c7;">PRT</div>
      <div><h3>Portal Distribuidora Express</h3><p>47 productos en vivo · Envíos en SMT</p></div>
    </div>
    <div class="flyer-store-card" data-flyer-store="capo">
      <div class="flyer-monogram" style="background:#b91c1c;color:#fff;border-color:#b91c1c;">CAPO</div>
      <div><h3>Autoservicio Capo</h3><p>12 ofertas semanales · Week Sale Tucumán</p></div>
    </div>
    <div class="flyer-store-card" data-flyer-store="carrefour">
      <div class="flyer-monogram" style="background:#1d4ed8;color:#fff;border-color:#1d4ed8;">CF</div>
      <div><h3>Carrefour Tucumán</h3><p>Hiper Av. Roca y Av. Perón · Catálogo en vivo</p></div>
    </div>
    <div class="flyer-store-card" data-flyer-store="masonline">
      <div class="flyer-monogram" style="background:#0f766e;color:#fff;border-color:#0f766e;">CM</div>
      <div><h3>ChangoMás</h3><p>Av. Mate de Luna y Zona Este · Catálogo en vivo</p></div>
    </div>
    <a class="flyer-store-card" href="https://larotondamayorista.com.ar/tucuman/" target="_blank" rel="noopener noreferrer" style="text-decoration:none;color:inherit;">
      <div class="flyer-monogram" style="background:#0d1321;color:#fff;border-color:#0d1321;">ROT</div>
      <div><h3>La Rotonda de Lácteos</h3><p>Av. Colón 651, SMT · Acceso minorista y mayorista →</p></div>
    </a>
    <a class="flyer-store-card" href="https://www.gomezpardo.com.ar/" target="_blank" rel="noopener noreferrer" style="text-decoration:none;color:inherit;">
      <div class="flyer-monogram" style="background:#b45309;color:#fff;border-color:#b45309;">GP</div>
      <div><h3>Gómez Pardo</h3><p>Sucursales en SMT y Yerba Buena · Ver web →</p></div>
    </a>
  `;
}

function renderCartDrawer() {
  const body = document.getElementById("cartBody");
  const footer = document.getElementById("cartFooter");
  const map = new Map(state.catalog.products.map((p) => [p.id, p]));
  const items = state.cart.map((id) => map.get(id)).filter(Boolean);

  if (!items.length) {
    body.innerHTML = `<div class="empty-state">Tu changuito está vacío.</div>`;
    footer.innerHTML = "";
    return;
  }

  let total = 0;
  let worst = 0;
  body.innerHTML = items.map((p) => {
    const pBest = applyPromo(p.best_price);
    total += pBest;
    worst += applyPromo(p.highest_price);
    return `
      <div class="cart-item">
        <div>
          <p class="cart-item-title">${escapeHtml(p.name)}</p>
          <p class="cart-item-sub">${formatARS(pBest)} en ${escapeHtml(p.offers[0].store_name)}</p>
        </div>
        <button class="btn-cart-mini" data-cart-remove="${escapeHtml(p.id)}" type="button">Quitar</button>
      </div>
    `;
  }).join("");

  const saved = Math.max(0, worst - total);

  // Single-store + shipping simulator
  const storeTotals = {};
  for (const p of items) {
    for (const o of p.offers) {
      if (!storeTotals[o.store_id]) {
        storeTotals[o.store_id] = { store_id: o.store_id, store_name: o.store_name, subtotal: 0, count: 0 };
      }
      storeTotals[o.store_id].subtotal += applyPromo(o.price);
      storeTotals[o.store_id].count += 1;
    }
  }

  const rankedStores = Object.values(storeTotals)
    .sort((a, b) => (b.count - a.count) || (a.subtotal - b.subtotal))
    .slice(0, 4);

  const simRows = rankedStores.map((st, idx) => {
    const meta = STORE_META[st.store_id] || { abbr: st.store_name.slice(0, 3).toUpperCase(), bg: "#334155", ship: 4500, freeMin: 65000, pickupFree: true };
    let shipCost = 0;
    let shipLabel = "Envío gratis";
    if (state.cartPickupOnly && meta.pickupFree) {
      shipCost = 0;
      shipLabel = "Retiro en sucursal ($0)";
    } else if (meta.ship > 0) {
      if (meta.freeMin > 0 && st.subtotal >= meta.freeMin) {
        shipCost = 0;
        shipLabel = `Envío gratis (supera ${formatARS(meta.freeMin)})`;
      } else {
        shipCost = meta.ship;
        const falta = meta.freeMin > 0 ? ` · Gratis desde ${formatARS(meta.freeMin)}` : "";
        shipLabel = `Envío est. ${formatARS(shipCost)}${falta}`;
      }
    }
    const finalTotal = st.subtotal + shipCost;
    const missing = items.length - st.count;
    return `
      <div class="sim-store-row ${idx === 0 ? "is-winner" : ""}">
        <div class="sim-row-top">
          <span class="store-compare-left">
            <span class="store-chip-logo" style="background:${meta.bg}">${escapeHtml(meta.abbr)}</span>
            <span>${escapeHtml(st.store_name)} (${st.count}/${items.length})</span>
          </span>
          <span>${formatARS(finalTotal)}</span>
        </div>
        <div class="sim-row-sub">Productos ${formatARS(st.subtotal)} · ${shipLabel}${missing > 0 ? ` · Faltan ${missing}` : ""}</div>
      </div>
    `;
  }).join("");

  footer.innerHTML = `
    <div class="cart-summary-box">
      <div class="cart-total-row"><span>Total optimizado (mezclando)</span><span>${formatARS(total)}</span></div>
      <p style="margin:0;color:var(--success);font-weight:600;">${saved > 0 ? `Ahorrás ${formatARS(saved)} eligiendo el mejor precio por producto.` : "Mejor precio seleccionado."}</p>
      <div class="sim-box">
        <p class="sim-title">Simulador: si comprás todo en un lugar</p>
        <label class="sim-toggle">
          <input type="checkbox" id="cartPickupToggle" ${state.cartPickupOnly ? "checked" : ""} />
          <span>Retirar en sucursal SMT ($0 envío)</span>
        </label>
        ${simRows}
      </div>
    </div>
  `;
}

function openCart(open) {
  document.getElementById("drawerBackdrop").hidden = !open;
  document.getElementById("cartDrawer").hidden = !open;
  if (open) renderCartDrawer();
}

function openTipModal(open) {
  document.getElementById("tipBackdrop").hidden = !open;
  document.getElementById("tipModal").hidden = !open;
}

function openB2bModal(open) {
  document.getElementById("b2bBackdrop").hidden = !open;
  document.getElementById("b2bModal").hidden = !open;
}

function bindEvents() {
  document.getElementById("searchInput").addEventListener("input", (e) => {
    state.search = e.target.value;
    state.storeFilter = "all";
    state.pageLimit = 24;
    renderProducts();
  });

  document.getElementById("onlyCompared").addEventListener("change", (e) => {
    state.onlyCompared = e.target.checked;
    state.pageLimit = 24;
    renderProducts();
  });

  document.getElementById("onlySmtPickup").addEventListener("change", (e) => {
    state.onlySmtPickup = e.target.checked;
    state.pageLimit = 24;
    renderProducts();
  });

  document.getElementById("onlyFreeShip")?.addEventListener("change", (e) => {
    state.onlyFreeShip = e.target.checked;
    state.pageLimit = 24;
    renderProducts();
  });

  document.querySelectorAll("[data-ml-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mlTab = btn.dataset.mlTab;
      document.querySelectorAll("[data-ml-tab]").forEach((b) => b.classList.toggle("active", b === btn));
      renderSamsungSection();
    });
  });

  document.getElementById("onlyCanasta").addEventListener("change", (e) => {
    state.onlyCanasta = e.target.checked;
    state.pageLimit = 24;
    renderProducts();
  });

  document.getElementById("dayTabs").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-day]");
    if (!btn) return;
    state.selectedDay = btn.dataset.day;
    renderCalendar();
  });

  document.getElementById("sortSelect").addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    renderProducts();
  });

  document.getElementById("closeDealBtn").addEventListener("click", closeDealModal);
  document.getElementById("dealBackdrop").addEventListener("click", closeDealModal);
  ["calcPrice", "calcMonths", "calcCashDisc", "calcInf"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", renderCuotasCalc);
  });

  document.getElementById("alertsBtn").addEventListener("click", async () => {
    if (!("Notification" in window)) {
      window.open("https://t.me/canutotucuman", "_blank", "noopener,noreferrer");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      showToast("Alertas activadas · También seguinos en @canutotucuman");
    } else {
      showToast("Sumate a Telegram @canutotucuman para recibir alertas diarias");
    }
  });

  document.getElementById("onlyRealDeals").addEventListener("change", (e) => {
    state.onlyRealDeals = e.target.checked;
    state.pageLimit = 24;
    renderProducts();
    document.getElementById("ofertas")?.scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("themeToggleBtn").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
    document.getElementById("themeToggleBtn").textContent = next === "dark" ? "☀️" : "🌙";
  });

  document.getElementById("geoBtn").addEventListener("click", () => {
    if (!navigator.geolocation) {
      showToast("Tu navegador no soporta GPS; elegí una zona.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.userGeo = { label: "Tu ubicación", lat: pos.coords.latitude, lon: pos.coords.longitude };
        localStorage.setItem(GEO_KEY, JSON.stringify(state.userGeo));
        renderProducts();
        renderShippingSection();
        showToast("Ubicación detectada: mostrando distancias a pie y envío");
      },
      () => {
        state.userGeo = ZONES_SMT.centro;
        const zoneEl = document.getElementById("zoneSelect");
        zoneEl.value = "centro";
        syncSelectWrap(zoneEl);
        localStorage.setItem(GEO_KEY, JSON.stringify(state.userGeo));
        renderProducts();
        renderShippingSection();
        showToast("Mostrando distancias desde Centro SMT (podés cambiar de zona)");
      },
      { timeout: 6000 }
    );
  });

  document.getElementById("zoneSelect").addEventListener("change", (e) => {
    const z = ZONES_SMT[e.target.value];
    state.userGeo = z || null;
    if (z) localStorage.setItem(GEO_KEY, JSON.stringify(z));
    else localStorage.removeItem(GEO_KEY);
    renderProducts();
    renderShippingSection();
    if (z) showToast(`Zona activa: ${z.label}`);
  });

  document.getElementById("openCartBtn").addEventListener("click", () => openCart(true));
  document.getElementById("closeCartBtn").addEventListener("click", () => openCart(false));
  document.getElementById("drawerBackdrop").addEventListener("click", () => openCart(false));

  document.getElementById("openTipBtn").addEventListener("click", () => openTipModal(true));
  document.getElementById("closeTipBtn").addEventListener("click", () => openTipModal(false));
  document.getElementById("tipBackdrop").addEventListener("click", () => openTipModal(false));

  document.getElementById("openB2bBtn").addEventListener("click", () => openB2bModal(true));
  document.getElementById("closeB2bBtn").addEventListener("click", () => openB2bModal(false));
  document.getElementById("b2bBackdrop").addEventListener("click", () => openB2bModal(false));

  document.getElementById("b2bForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const store = document.getElementById("b2bStore").value.trim();
    const cat = document.getElementById("b2bCategory").value.trim();
    const contact = document.getElementById("b2bContact").value.trim();
    const msg = `Hola Canuto! Quiero un reporte gratis de precios de competencia en Tucumán:\n• Comercio: ${store}\n• Rubro: ${cat}\n• Contacto: ${contact}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    e.target.reset();
    openB2bModal(false);
    showToast("Solicitud B2B lista para enviar por WhatsApp");
  });

  document.getElementById("tipForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const prod = document.getElementById("tipProduct").value.trim();
    const price = document.getElementById("tipPrice").value.trim();
    const store = document.getElementById("tipStore").value.trim();
    const msg = `¡Hola Canuto! Paso un dato en Tucumán:\n• Producto: ${prod}\n• Precio: ${price}\n• Comercio: ${store}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    e.target.reset();
    openTipModal(false);
    showToast("Dato listo para enviar por WhatsApp");
  });

  document.body.addEventListener("click", (e) => {
    const storyBtn = e.target.closest("[data-story]");
    if (storyBtn) {
      const sid = storyBtn.dataset.story;
      if (storyBtn.dataset.scroll) {
        document.querySelector(storyBtn.dataset.scroll)?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      if (storyBtn.dataset.storySearch) {
        state.category = "all";
        state.storeFilter = "all";
        state.search = storyBtn.dataset.storySearch;
        document.getElementById("searchInput").value = state.search;
        state.pageLimit = 24;
        renderStories();
        renderProducts();
        document.getElementById("ofertas")?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      state.category = sid;
      state.storeFilter = "all";
      state.search = "";
      document.getElementById("searchInput").value = "";
      state.pageLimit = 24;
      renderStories();
      renderProducts();
      document.getElementById("ofertas")?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    const couponBtn = e.target.closest("[data-coupon-promo]");
    if (couponBtn) {
      const pid = couponBtn.dataset.couponPromo;
      const nextId = state.promo.id === pid ? "none" : pid;
      state.promo = nextId === "none"
        ? { id: "none", label: "Sin promo", pct: 0 }
        : { id: pid, label: couponBtn.dataset.couponLabel, pct: Number(couponBtn.dataset.couponPct) };
      renderCoupons();
      renderProducts();
      renderSamsungSection();
      showToast(state.promo.pct ? `Simulando ${state.promo.label}` : "Promo desactivada");
      return;
    }

    const flyerCard = e.target.closest("[data-flyer-store]");
    if (flyerCard) {
      state.category = "all";
      state.storeFilter = flyerCard.dataset.flyerStore;
      state.pageLimit = 24;
      renderStories();
      renderProducts();
      document.getElementById("ofertas")?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    const cartToggle = e.target.closest("[data-cart-toggle]");
    if (cartToggle) {
      const id = cartToggle.dataset.cartToggle;
      if (!state.cart.includes(id)) recordClick(id);
      state.cart = state.cart.includes(id) ? state.cart.filter((x) => x !== id) : [...state.cart, id];
      saveCart();
      renderProducts();
      renderSamsungSection();
      return;
    }

    const trackLink = e.target.closest("[data-track-click]");
    if (trackLink) {
      recordClick(trackLink.dataset.trackClick);
      renderProducts();
      return;
    }

    const cartRemove = e.target.closest("[data-cart-remove]");
    if (cartRemove) {
      state.cart = state.cart.filter((x) => x !== cartRemove.dataset.cartRemove);
      saveCart();
      renderCartDrawer();
      renderProducts();
      return;
    }

    if (e.target.id === "loadMoreBtn") {
      state.pageLimit += 24;
      renderProducts();
      return;
    }

    if (e.target.id === "cartPickupToggle") {
      state.cartPickupOnly = e.target.checked;
      renderCartDrawer();
      return;
    }

    const favBtn = e.target.closest("[data-fav-store]");
    if (favBtn) {
      const sid = favBtn.dataset.favStore;
      state.favStores = state.favStores.includes(sid)
        ? state.favStores.filter((x) => x !== sid)
        : [...state.favStores, sid];
      localStorage.setItem(FAV_STORES_KEY, JSON.stringify(state.favStores));
      renderShippingSection();
      renderProducts();
      showToast(state.favStores.includes(sid) ? "Tienda guardada en tus preferidas (alternativas visibles)" : "Tienda quitada de preferidas");
      return;
    }

    const storyPngBtn = e.target.closest("[data-story-png]");
    if (storyPngBtn) {
      const id = storyPngBtn.dataset.storyPng;
      const prod = state.catalog.products.find((x) => x.id === id);
      if (prod) generateStoryPng(prod);
      return;
    }

    const evBtn = e.target.closest("[data-event-cat]");
    if (evBtn) {
      state.category = evBtn.dataset.eventCat || "all";
      state.search = evBtn.dataset.eventSearch || "";
      document.getElementById("searchInput").value = state.search;
      state.pageLimit = 24;
      renderStories();
      renderProducts();
      document.getElementById("ofertas")?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    const openDealBtn = e.target.closest("[data-open-deal]");
    if (openDealBtn) {
      openDealModal(openDealBtn.dataset.openDeal);
      return;
    }

    const copyDealBtn = e.target.closest("[data-copy-url]");
    if (copyDealBtn) {
      navigator.clipboard?.writeText(copyDealBtn.dataset.copyUrl).then(() => showToast("Link del deal copiado"));
    }
  });
}

function syncSelectWrap(selectEl) {
  const label = selectEl?.closest(".select-wrap")?.querySelector(".select-label");
  if (!label) return;
  const opt = selectEl.options[selectEl.selectedIndex];
  label.textContent = opt ? opt.textContent : "";
}

function initSelectWraps() {
  document.querySelectorAll(".select-wrap select").forEach((el) => {
    syncSelectWrap(el);
    el.addEventListener("change", () => syncSelectWrap(el));
  });
}

async function init() {
  const savedTheme = localStorage.getItem(THEME_KEY) || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  document.getElementById("themeToggleBtn").textContent = savedTheme === "dark" ? "☀️" : "🌙";
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  bindEvents();
  initSelectWraps();
  saveCart();
  renderStories();
  renderCalendar();
  renderCoupons();
  renderUtilities();
  renderBusPanel();
  renderTelecomPanel();
  renderFlyers();
  renderShippingSection();
  renderEventsGrid();
  renderCuotasCalc();
  try {
    const resp = await fetch(`data/catalog.json?v=${Date.now()}`);
    state.catalog = await resp.json();
    renderProducts();
    renderCanastaSection();
    renderSamsungSection();
    renderFuelPanel();
    renderCommunitySources();
    syncGlobalClicks();
    const initialDeal = new URLSearchParams(window.location.search).get("p");
    if (initialDeal) openDealModal(initialDeal);
  } catch (err) {
    document.getElementById("productGrid").innerHTML = `<div class="empty-state">Error cargando catalog.json.</div>`;
    console.error(err);
  }
}

init();
