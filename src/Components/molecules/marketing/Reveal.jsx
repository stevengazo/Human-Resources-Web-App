import { motion, useReducedMotion } from 'framer-motion';
import { DURACION, EASE_OUT } from '../../../utils/motion';

/**
 * Aparición suave al entrar en pantalla. Envuelve secciones del sitio público
 * para dar ritmo sin recargar la navegación. Se reproduce una sola vez.
 *
 * Con `prefers-reduced-motion` solo se desvanece, sin desplazamiento ni retardo.
 *
 * @param {number} [delay] Retardo en segundos (usa `retardoEscalonado` para listas).
 */
const Reveal = ({ children, delay = 0, className = '' }) => {
  const reducido = useReducedMotion();

  return (
    <motion.div
      data-testid="reveal"
      initial={{ opacity: 0, y: reducido ? 0 : 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15, margin: '0px 0px -8% 0px' }}
      transition={{
        duration: reducido ? 0.2 : DURACION.apoyo,
        delay: reducido ? 0 : delay,
        ease: EASE_OUT,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export default Reveal;
