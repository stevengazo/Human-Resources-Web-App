import { useRef } from 'react';
import { motion, useReducedMotion, useScroll } from 'framer-motion';

/**
 * Línea vertical que se va llenando con el scroll mientras se leen los pasos
 * de una lista (el avance del lector se convierte en el avance del proceso).
 *
 * Se dibuja detrás de los indicadores de `StepCard`; `offset` alinea la línea
 * con el centro del círculo (24px = mitad de `h-12`). Con
 * `prefers-reduced-motion` la línea aparece llena y quieta.
 *
 * @param {number} [offset] Distancia en px desde la izquierda.
 */
const ScrollTrack = ({ children, offset = 24, className = '' }) => {
  const ref = useRef(null);
  const reducido = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 75%', 'end 55%'],
  });

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.span
        aria-hidden="true"
        data-testid="scroll-track"
        style={{ left: offset, scaleY: reducido ? 1 : scrollYProgress }}
        className="pointer-events-none absolute bottom-6 top-6 w-0.5 -translate-x-1/2 origin-top
                   rounded-full bg-linear-to-b from-brand to-accent"
      />
      {children}
    </div>
  );
};

export default ScrollTrack;
