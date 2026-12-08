import { motion, useReducedMotion } from 'framer-motion';
import { contenedorDeEntrada, varianteDeEntrada } from '../../../utils/motion';

/**
 * Encabezado de sección del sitio público: antetítulo, título y bajada.
 *
 * @param {string} [eyebrow]  Antetítulo corto (se muestra en color de marca).
 * @param {string} title      Título de la sección.
 * @param {string} [subtitle] Párrafo descriptivo.
 * @param {boolean} [centered]
 * @param {boolean} [entrance] Entrada coordinada al montar (para el encabezado
 *   de cada página): el antetítulo se desvanece, el título sube y la bajada
 *   lo sigue. Úsalo una sola vez por página, arriba del todo.
 */
const SectionHeading = ({
  eyebrow,
  title,
  subtitle,
  centered = true,
  className = '',
  entrance = false,
}) => {
  const reducido = useReducedMotion();

  /* Sin `entrance` se renderiza HTML plano: el resto de secciones ya entran
     con `Reveal` y animar también aquí sería una doble entrada. */
  const Contenedor = entrance ? motion.div : 'div';
  const Antetitulo = entrance ? motion.p : 'p';
  const Titulo = entrance ? motion.h2 : 'h2';
  const Bajada = entrance ? motion.p : 'p';

  const coreografia = (papel) =>
    entrance ? { variants: varianteDeEntrada(papel, reducido) } : {};

  const contenedor = entrance
    ? {
        variants: contenedorDeEntrada(reducido),
        initial: 'oculto',
        animate: 'visible',
      }
    : {};

  return (
    <Contenedor
      {...contenedor}
      className={`max-w-2xl ${centered ? 'mx-auto text-center' : ''} ${className}`}
    >
      {eyebrow && (
        <Antetitulo
          {...coreografia('decoracion')}
          className="mb-3 text-xs font-bold uppercase tracking-widest text-brand"
        >
          {eyebrow}
        </Antetitulo>
      )}

      <Titulo
        {...coreografia('lead')}
        className="text-3xl sm:text-4xl font-bold tracking-tight text-ink text-balance"
      >
        {title}
      </Titulo>

      {subtitle && (
        <Bajada
          {...coreografia('apoyo')}
          className="mt-4 text-base sm:text-lg leading-relaxed text-ink-muted text-pretty"
        >
          {subtitle}
        </Bajada>
      )}
    </Contenedor>
  );
};

export default SectionHeading;
