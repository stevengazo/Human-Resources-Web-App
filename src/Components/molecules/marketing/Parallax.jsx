import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';

/**
 * Capa que se desplaza un poco más lento que el scroll mientras su bloque
 * sale de pantalla: da profundidad a la portada sin secuestrar el scroll.
 *
 * Solo anima `transform` (no provoca layout). Con `prefers-reduced-motion`
 * se queda quieta.
 *
 * @param {number} [distancia] Píxeles que se desplaza al salir de pantalla
 *   (negativo = sube, positivo = baja).
 */
const Parallax = ({ children, distancia = -40, className = '' }) => {
  const ref = useRef(null);
  const reducido = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, distancia]);

  return (
    <motion.div
      ref={ref}
      style={reducido ? undefined : { y }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export default Parallax;
