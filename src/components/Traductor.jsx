import { useEffect, useRef, useState } from 'react';
import { Copy, Translate } from '@phosphor-icons/react';
import { FRASES, IDIOMAS, idiomaSugerido, MAX_CARACTERES, mensajeTraduccion, traducir } from '../lib/traductor.js';
import { useToast } from './ui.jsx';

export default function Traductor({ destino }) {
  const toast = useToast();
  const [idioma, setIdioma] = useState(() => idiomaSugerido(destino.id));
  const [texto, setTexto] = useState('');
  const [resultado, setResultado] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const pedido = useRef(null);

  // Si el usuario cambia de pestaña a mitad de un pedido, lo cancelamos
  useEffect(() => () => pedido.current?.abort(), []);

  const enviar = async (frase = texto, lengua = idioma) => {
    pedido.current?.abort();
    const control = new AbortController();
    pedido.current = control;
    setCargando(true);
    setError('');
    try {
      const traduccion = await traducir(frase, lengua, { signal: control.signal });
      setResultado({ original: frase.trim(), traduccion, idioma: lengua });
    } catch (e) {
      if (e.name !== 'AbortError') setError(mensajeTraduccion(e));
    } finally {
      if (pedido.current === control) setCargando(false);
    }
  };

  const usarFrase = (f) => {
    setTexto(f);
    enviar(f);
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(resultado.traduccion);
      toast.ok('Traducción copiada.');
    } catch {
      toast.error('No pudimos copiar. Seleccioná el texto a mano.');
    }
  };

  const nombreIdioma = (id) => IDIOMAS.find((i) => i.id === id)?.nombre;
  const hablaEspanol = destino.idioma === 'Español';

  return (
    <section className="glass rec-card trad" aria-labelledby="rec-trad">
      <header>
        <h2 id="rec-trad" className="rec-card__title">
          Frases para el viaje
        </h2>
        <p className="muted">
          {hablaEspanol
            ? `En ${destino.nombre} se habla español. Te dejamos el traductor en inglés por si lo necesitás en el camino.`
            : `En ${destino.nombre} se habla ${destino.idioma.toLowerCase()}. Escribí en español y te lo traducimos.`}
        </p>
      </header>

      <form
        className="trad__form"
        onSubmit={(e) => {
          e.preventDefault();
          enviar();
        }}
      >
        <div className="field trad__texto">
          <label htmlFor="trad-texto">En español</label>
          <textarea
            id="trad-texto"
            className="textarea"
            rows={2}
            maxLength={MAX_CARACTERES}
            placeholder="Ej: ¿A qué hora cierra el museo?"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="trad-idioma">Traducir al</label>
          <select
            id="trad-idioma"
            className="select"
            value={idioma}
            onChange={(e) => {
              setIdioma(e.target.value);
              if (resultado) enviar(resultado.original, e.target.value);
            }}
          >
            {IDIOMAS.map((i) => (
              <option key={i.id} value={i.id}>
                {i.nombre}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn--primary btn--sm trad__btn" disabled={!texto.trim() || cargando}>
          <Translate size={16} /> {cargando ? 'Traduciendo' : 'Traducir'}
        </button>
      </form>

      <div className="trad__frases" aria-label="Frases frecuentes">
        {FRASES.map((f) => (
          <button key={f} type="button" className="chip trad__chip" onClick={() => usarFrase(f)} disabled={cargando}>
            {f}
          </button>
        ))}
      </div>

      <div aria-live="polite">
        {error && <p className="notice">{error}</p>}
        {resultado && !error && (
          <div className="trad__res">
            <p className="muted trad__orig">{resultado.original}</p>
            <p className="trad__out" lang={resultado.idioma}>
              {resultado.traduccion}
            </p>
            <div className="trad__pie">
              <span className="muted">{nombreIdioma(resultado.idioma)}</span>
              <button type="button" className="btn btn--ghost btn--sm" onClick={copiar}>
                <Copy size={16} /> Copiar
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="muted rec-card__fine">
        Traducción automática de MyMemory. Sirve para frases cortas; para algo importante, como una consulta médica,
        conviene confirmarla.
      </p>
    </section>
  );
}
