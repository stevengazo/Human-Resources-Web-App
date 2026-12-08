import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT } from '../../../utils/motion';

/**
 * Barrido de izquierda a derecha al entrar en pantalla: se usa para un cambio
 * de estado («antes» → «después»), no como entrada genérica (para eso está
 * `Reveal`). Una vez por página como mucho.
 *
 * Con `prefers-reduced-motion` se convierte en un fundido simple.
 *
 * @param {number} [delay] Segundos.
 */
const WipeReveal = ({ children, delay = 0, className = '' }) => {
  const reducido = useReducedMotion();

  const oculto = reducido
    ? { opacity: 0 }
    : { clipPath: 'inset(0% 100% 0% 0% round 12px)' };
  const visible = reducido
    ? { opacity: 1 }
    : { clipPath: 'inset(0% 0% 0% 0% round 12px)' };

  /* El observador va en el contenedor externo: Chromium aplica el
     `clip-path` del propio elemento al calcular la intersección, así que un
     elemento recortado al 100% nunca "entraría" en pantalla. */
  return (
    <motion.div
      initial="oculto"
      whileInView="visible"
      viewport={{ once: true, amount: 0.4 }}
      className={className}
    >
      <motion.div
        data-testid="wipe-reveal"
        variants={{ oculto, visible }}
        transition={{
          duration: reducido ? 0.2 : 0.8,
          delay: reducido ? 0 : delay,
          ease: EASE_OUT,
        }}
        className="h-full"
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

export default WipeReveal;
