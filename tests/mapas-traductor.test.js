import { afterEach, describe, expect, it, vi } from 'vitest';
import { conCiudad, linkLugar, linkRecorrido, mapaEmbebido } from '../src/lib/mapas.js';
import { idiomaSugerido, mensajeTraduccion, traducir } from '../src/lib/traductor.js';

describe('mapas', () => {
  it('suma la ciudad al lugar, salvo que ya la tenga', () => {
    expect(conCiudad('Plaza Mayor', 'Madrid')).toBe('Plaza Mayor, Madrid');
    expect(conCiudad('Museo del Prado, Madrid', 'Madrid')).toBe('Museo del Prado, Madrid');
    expect(conCiudad('  ', 'Madrid')).toBe('');
  });

  it('arma el link de búsqueda con el formato oficial de Maps', () => {
    expect(linkLugar('Pan de Azúcar', 'Río de Janeiro')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Pan%20de%20Az%C3%BAcar%2C%20R%C3%ADo%20de%20Janeiro',
    );
    expect(linkLugar('', 'Madrid')).toBeNull();
    expect(mapaEmbebido('Coliseo', 'Roma')).toContain('output=embed');
  });

  it('el recorrido va del primer lugar al último pasando por los del medio', () => {
    const url = new URL(linkRecorrido(['Hotel', 'Museo', 'Parque', 'Cena'], 'Roma'));
    expect(url.pathname).toBe('/maps/dir/');
    expect(url.searchParams.get('origin')).toBe('Hotel, Roma');
    expect(url.searchParams.get('destination')).toBe('Cena, Roma');
    expect(url.searchParams.get('waypoints')).toBe('Museo, Roma|Parque, Roma');
  });

  it('con un solo lugar devuelve una búsqueda y sin lugares, nada', () => {
    expect(linkRecorrido(['Hotel'], 'Roma')).toContain('/maps/search/');
    expect(linkRecorrido([], 'Roma')).toBeNull();
  });
});

describe('traductor', () => {
  afterEach(() => vi.unstubAllGlobals());

  const respuesta = (cuerpo, ok = true) => vi.fn().mockResolvedValue({ ok, status: ok ? 200 : 500, json: async () => cuerpo });

  it('sugiere el idioma del destino y inglés en los de habla hispana', () => {
    expect(idiomaSugerido('brasil')).toBe('pt-BR');
    expect(idiomaSugerido('italia')).toBe('it');
    expect(idiomaSugerido('chile')).toBe('en');
  });

  it('pide la traducción de español al idioma elegido y limpia las entidades', async () => {
    const fetchFalso = respuesta({ responseStatus: 200, responseData: { translatedText: 'Where&#39;s the station?' } });
    vi.stubGlobal('fetch', fetchFalso);
    await expect(traducir('¿Dónde queda la estación?', 'en')).resolves.toBe("Where's the station?");
    expect(fetchFalso.mock.calls[0][0]).toContain('langpair=es|en');
  });

  it('avisa cuando se termina el cupo o falla la conexión', async () => {
    vi.stubGlobal('fetch', respuesta({ quotaFinished: true }));
    const e1 = await traducir('Hola', 'en').catch((e) => e);
    expect(mensajeTraduccion(e1)).toMatch(/cupo/);

    vi.stubGlobal('fetch', respuesta({}, false));
    const e2 = await traducir('Hola', 'en').catch((e) => e);
    expect(mensajeTraduccion(e2)).toMatch(/conexión/);
  });

  it('no llama a la API con un texto vacío', async () => {
    const fetchFalso = vi.fn();
    vi.stubGlobal('fetch', fetchFalso);
    await expect(traducir('   ', 'en')).rejects.toThrow('vacio');
    expect(fetchFalso).not.toHaveBeenCalled();
  });
});
