import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

/**
 * Guard de rutas de colaborador (`MainLayout`). Decide en tres pasos:
 *
 * 1. Mientras `AppContext` restaura la sesión al refrescar, muestra un cargador
 *    neutro: decidir antes de tiempo mandaría a /login por error.
 * 2. Identidad sin empresa elegida (login hecho, falta el selector) → /select-company.
 * 3. Sin sesión → /login, recordando de dónde venía para volver después.
 *
 * Con sesión y empresa, renderiza `children` o el `Outlet` de la ruta.
 */
const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const { isAuthenticated, authLoading, company, pendingCompanies } =
    useAppContext();

  if (authLoading) {
    return (
      <div
        role="status"
        aria-label="Cargando sesión"
        className="flex min-h-screen items-center justify-center bg-canvas"
      >
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-stroke border-t-brand" />
      </div>
    );
  }

  if (isAuthenticated && company) {
    return children ?? <Outlet />;
  }

  if (isAuthenticated || pendingCompanies) {
    return <Navigate to="/select-company" replace />;
  }

  return <Navigate to="/login" replace state={{ from: location }} />;
};

export default ProtectedRoute;
