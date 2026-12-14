// Traduccion con la API publica de MyMemory (gratis, sin clave, hasta 500 caracteres por pedido).
// https://mymemory.translated.net/doc/spec.php

export const IDIOMAS = [
  { id: 'pt-BR', nombre: 'Portugués' },
  { id: 'en', nombre: 'Inglés' },
  { id: 'it', nombre: 'Italiano' },
  { id: 'nl', nombre: 'Neerlandés' },
  { id: 'fr', nombre: 'Francés' },
];

// Idioma que conviene en cada destino. En los de habla hispana sugerimos inglés.
const POR_DESTINO = {
  brasil: 'pt-BR',
  italia: 'it',
  eeuu: 'en',
  aruba: 'nl',
};

export const idiomaSugerido = (destinoId) => POR_DESTINO[destinoId] || 'en';

export const FRASES = [
  'Hola, ¿cómo estás?',
  '¿Cuánto cuesta?',
  '¿Dónde queda el baño?',
  'La cuenta, por favor.',
  '¿Cómo llego a la estación?',
  'Tengo una reserva a nombre de',
  'Necesito un médico.',
];

const API = 'https://api.mymemory.translated.net/get';
export const MAX_CARACTERES = 450;

// MyMemory a veces devuelve comillas y apostrofes como entidades HTML
const ENTIDADES = { '&#39;': "'", '&quot;': '"', '&amp;': '&', '&lt;': '<', '&gt;': '>' };
const limpiar = (t) => t.replace(/&#39;|&quot;|&amp;|&lt;|&gt;/g, (e) => ENTIDADES[e]);

export async function traducir(texto, idioma, { signal } = {}) {
  const q = texto.trim().slice(0, MAX_CARACTERES);
  if (!q) throw new Error('vacio');
  const url = `${API}?q=${encodeURIComponent(q)}&langpair=es|${idioma}`;

  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`http-${res.status}`);
  const datos = await res.json();
  if (datos.quotaFinished) throw new Error('cupo');
  if (Number(datos.responseStatus) !== 200 || !datos.responseData?.translatedText) throw new Error('sin-traduccion');
  return limpiar(datos.responseData.translatedText);
}

export function mensajeTraduccion(error) {
  if (error?.message === 'cupo') return 'Se terminó el cupo diario de traducciones gratis. Probá de nuevo mañana.';
  if (error?.message === 'vacio') return 'Escribí una frase para traducir.';
  return 'No pudimos traducir ahora. Revisá tu conexión y probá de nuevo.';
}
