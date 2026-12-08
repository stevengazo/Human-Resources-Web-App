import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import CtaButton from '../../molecules/marketing/CtaButton';

/**
 * Banner de cierre con degradado de marca. Se repite al final de cada
 * página pública para mantener una única llamada a la acción clara.
 *
 * Es el cierre de cada página: la tarjeta crece de 94% a 100% mientras sube a
 * la vista (ligada al scroll, solo `transform`) y los halos se desplazan en
 * sentido contrario para darle profundidad. Con `prefers-reduced-motion`
 * queda quieta.
 */
const CtaBanner = ({
  titulo = '¿Listo para dejar el Excel de la planilla?',
  subtitulo = 'Agenda una demostración de 30 minutos y te mostramos el sistema con un caso parecido al de tu empresa.',
  ctaPrimario = { to: '/contacto', label: 'Solicitar demo' },
  ctaSecundario = { to: '/precios', label: 'Ver precios' },
}) => {
  const ref = useRef(null);
  const reducido = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });
  const escala = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  const haloArriba = useTransform(scrollYProgress, [0, 1], [40, 0]);
  const haloAbajo = useTransform(scrollYProgress, [0, 1], [-40, 0]);

  return (
    <section ref={ref} className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        data-testid="cta-banner"
        style={reducido ? undefined : { scale: escala }}
        className="relative overflow-hidden rounded-xl bg-linear-to-r from-brand to-accent px-6 py-14 text-center shadow-xl sm:px-12"
      >
        {/* Halos decorativos */}
        <motion.span
          aria-hidden="true"
          style={reducido ? undefined : { y: haloArriba }}
          className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
        />
        <motion.span
          aria-hidden="true"
          style={reducido ? undefined : { y: haloAbajo }}
          className="pointer-events-none absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-white/10 blur-2xl"
        />

        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
            {titulo}
          </h2>

          <p className="mt-4 text-base leading-relaxed text-white/85 text-pretty">
            {subtitulo}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <CtaButton to={ctaPrimario.to} variant="onDark" size="lg">
              {ctaPrimario.label}
              <ArrowRight size={18} />
            </CtaButton>

            {ctaSecundario && (
              <CtaButton
                to={ctaSecundario.to}
                variant="onDarkOutline"
                size="lg"
              >
                {ctaSecundario.label}
              </CtaButton>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default CtaBanner;
