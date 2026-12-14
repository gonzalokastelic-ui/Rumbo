// Links a Google Maps con el formato oficial "Maps URLs" (no necesita clave).
// Le agregamos la ciudad del viaje al lugar para que Maps no busque "Plaza Mayor" en otro país.

const BASE = 'https://www.google.com/maps';

export function conCiudad(lugar, ciudad) {
  const l = (lugar || '').trim();
  if (!l) return '';
  if (!ciudad || l.toLowerCase().includes(ciudad.toLowerCase())) return l;
  return `${l}, ${ciudad}`;
}

// Abre Google Maps buscando un lugar
export function linkLugar(lugar, ciudad) {
  const q = conCiudad(lugar, ciudad);
  return q ? `${BASE}/search/?api=1&query=${encodeURIComponent(q)}` : null;
}

// Mapa chico para mostrar adentro de la app (iframe)
export function mapaEmbebido(lugar, ciudad) {
  const q = conCiudad(lugar, ciudad);
  return q ? `${BASE}?q=${encodeURIComponent(q)}&z=15&output=embed` : null;
}

// Recorrido del dia: del primer lugar al ultimo, pasando por los del medio, en el orden del itinerario
export function linkRecorrido(lugares, ciudad) {
  const lista = lugares.map((l) => conCiudad(l, ciudad)).filter(Boolean);
  if (lista.length === 0) return null;
  if (lista.length === 1) return linkLugar(lista[0]);
  const origen = lista[0];
  const destino = lista[lista.length - 1];
  const paradas = lista.slice(1, -1);
  let url = `${BASE}/dir/?api=1&origin=${encodeURIComponent(origen)}&destination=${encodeURIComponent(destino)}`;
  if (paradas.length) url += `&waypoints=${encodeURIComponent(paradas.join('|'))}`;
  return url;
}
