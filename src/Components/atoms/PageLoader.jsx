/**
 * Indicador neutro mientras carga una página diferida (React.lazy).
 * Usa solo tokens de Fluent, así que respeta el modo claro y oscuro.
 */
const PageLoader = () => (
  <div
    role="status"
    aria-label="Cargando página"
    className="flex min-h-screen items-center justify-center bg-canvas"
  >
    <span className="h-8 w-8 animate-spin rounded-full border-2 border-stroke border-t-brand" />
  </div>
);

export default PageLoader;
