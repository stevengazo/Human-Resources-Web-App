import { useEffect, useRef } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { EASE_OUT, formatearCifra, parseCifra } from '../../../utils/motion';

/**
 * Cifra que sube desde cero la primera vez que queda a la vista (mitad visible).
 *
 * Escribe el texto directo en el DOM en cada cuadro, sin re-renderizar React.
 * Los lectores de pantalla leen siempre el valor final; con
 * `prefers-reduced-motion`, o si el valor no tiene número, se muestra tal cual.
 * Úsalo solo con cifras reales: un contador es una afirmación con movimiento.
 *
 * @param {string|number} valor Ej. "30+", "100%".
 * @param {number} [duracion] Segundos.
 */
const CountUp = ({ valor, duracion = 1.4, className = '' }) => {
  const ref = useRef(null);
  const reducido = useReducedMotion();
  const visible = useInView(ref, { once: true, amount: 0.5 });
  const cifra = parseCifra(valor);
  const final = cifra ? formatearCifra(cifra, 1) : String(valor ?? '');
  const anima = Boolean(cifra) && !reducido;

  useEffect(() => {
    const nodo = ref.current;
    if (!anima || !visible || !nodo) return undefined;
    const control = animate(0, 1, {
      duration: duracion,
      ease: EASE_OUT,
      onUpdate: (p) => {
        nodo.textContent = formatearCifra(cifra, p);
      },
    });
    return () => control.stop();
    // `cifra` se deriva de `valor`; depender del objeto reiniciaría la animación.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anima, visible, valor, duracion]);

  return (
    <span className={className}>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {anima && !visible ? formatearCifra(cifra, 0) : final}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
};

export default CountUp;
