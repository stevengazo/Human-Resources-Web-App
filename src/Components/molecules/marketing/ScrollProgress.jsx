import { motion, useScroll } from 'framer-motion';

/**
 * Barra fina que indica cuánto de la página se ha recorrido. Va pegada al
 * borde inferior de la barra de navegación del sitio público.
 *
 * Sigue el scroll 1:1 (sin resorte): es un indicador de posición, no
 * decoración, así que se mantiene igual con `prefers-reduced-motion`.
 * Solo anima `transform: scaleX`.
 */
const ScrollProgress = ({ className = '' }) => {
  const { scrollYProgress } = useScroll();

  return (
    <motion.div
      aria-hidden="true"
      data-testid="scroll-progress"
      style={{ scaleX: scrollYProgress }}
      className={`pointer-events-none h-0.5 origin-left bg-linear-to-r from-brand to-accent ${className}`}
    />
  );
};

export default ScrollProgress;
