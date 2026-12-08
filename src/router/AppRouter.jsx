import { lazy, Suspense } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useParams,
} from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import ManagerLayout from '../layouts/ManagerLayout';
import ProtectedRoute from './ProtectedRoute';
import PublicLayout from '../layouts/PublicLayout';
import PageLoader from '../Components/atoms/PageLoader';

// Páginas diferidas: cada una se descarga cuando se entra a su ruta.
const LandingPage = lazy(() => import('../pages/public/LandingPage'));
const FeaturesPage = lazy(() => import('../pages/public/FeaturesPage'));
const HowItWorksPage = lazy(() => import('../pages/public/HowItWorksPage'));
const PricingPage = lazy(() => import('../pages/public/PricingPage'));
const ContactPage = lazy(() => import('../pages/public/ContactPage'));
const MyProfilePage = lazy(() => import('../pages/MyProfilePage'));
const LoginPage = lazy(() => import('../pages/LoginPage'));
const SelectCompanyPage = lazy(() => import('../pages/SelectCompanyPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));
const RegisterPage = lazy(() => import('../pages/RegisterPage'));
const AcceptInvitePage = lazy(() => import('../pages/AcceptInvitePage'));
const UILibraryPage = lazy(() => import('../pages/UILibraryPage'));
const EmployeesPage = lazy(() => import('../pages/EmployeesPage'));
const ManagerPage = lazy(() => import('../pages/ManagerPage'));
const PayrollPage = lazy(() => import('../pages/PayrollPage'));
const ActionsPage = lazy(() => import('../pages/ActionsPage'));
const ViewEmployeePage = lazy(() => import('../pages/ViewEmployeePage'));
const SettingsPage = lazy(() => import('../pages/SettingsPage'));
const AuditPage = lazy(() => import('../pages/AuditPage'));
const ReportsPage = lazy(() => import('../pages/ReportsPage'));
const AutomationsPage = lazy(() => import('../pages/AutomationsPage'));
const NewPayrollPage = lazy(() => import('../pages/NewPayrollPage'));
const KPIPage = lazy(() => import('../pages/KPIPage'));
const PayrollView = lazy(() => import('../pages/PayrollView'));
const MyKPIs = lazy(() => import('../pages/MyKPIs'));
const MyCommissionsPage = lazy(() => import('../pages/MyComissionsPage'));
const MyPayrollsPage = lazy(() => import('../pages/MyPayrollsPage'));
const QuestionPage = lazy(() => import('../pages/QuestionPage'));
const ViewPerformancePage = lazy(() => import('../pages/ViewPerformancePage'));
const LoansPage = lazy(() => import('../pages/LoansPage'));
const ViewLoanPage = lazy(() => import('../pages/ViewLoanPage'));
const AbsencesPage = lazy(() => import('../pages/AbsencesPage'));
const MyLoansPage = lazy(() => import('../pages/MyLoansPage'));
const OrgChartPage = lazy(() => import('../pages/OrgChartPage'));
const PsychometricPage = lazy(() => import('../pages/PsychometricPage'));
const PsychometricTestEditorPage = lazy(
  () => import('../pages/PsychometricTestEditorPage')
);
const PsychometricAssignmentPage = lazy(
  () => import('../pages/PsychometricAssignmentPage')
);
const MyPsychometricsPage = lazy(() => import('../pages/MyPsychometricsPage'));
const TakePsychometricPage = lazy(
  () => import('../pages/TakePsychometricPage')
);
const MessagesPage = lazy(() => import('../pages/MessagesPage'));
const AutomationEditorPage = lazy(
  () => import('../pages/AutomationEditorPage')
);

/** Redirige la ruta antigua `/manager/perfornance/:id` a la corregida. */
const PerformanceRedirect = () => {
  const { id } = useParams();
  return <Navigate to={`/manager/performance/${id}`} replace />;
};

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Sitio público (marketing) */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/caracteristicas" element={<FeaturesPage />} />
            <Route path="/como-funciona" element={<HowItWorksPage />} />
            <Route path="/precios" element={<PricingPage />} />
            <Route path="/contacto" element={<ContactPage />} />
          </Route>

          {/* Autenticación */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/select-company" element={<SelectCompanyPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/invite/:token" element={<AcceptInvitePage />} />
          {/* Rutas privadas con layout - Empleados */}
          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/my-profile" element={<MyProfilePage />} />
            <Route path="/my-kpis" element={<MyKPIs />} />
            <Route path="/my-comissions" element={<MyCommissionsPage />} />
            <Route path="/my-payrolls" element={<MyPayrollsPage />} />
            <Route path="/my-loans" element={<MyLoansPage />} />
            <Route path="/my-evaluations" element={<MyPsychometricsPage />} />
            <Route
              path="/my-evaluations/:id"
              element={<TakePsychometricPage />}
            />
            <Route path="/messages" element={<MessagesPage />} />
          </Route>
          {/* Rutas de Administrador y RH */}

          <Route element={<ManagerLayout />}>
            <Route path="/manager" element={<ManagerPage />} />
            <Route path="/manager/employees" element={<EmployeesPage />} />
            <Route path="/manager/payroll" element={<PayrollPage />} />
            <Route path="/manager/payroll/:id" element={<PayrollView />} />
            <Route path="/manager/actions" element={<ActionsPage />} />
            <Route path="/manager/kpis" element={<KPIPage />} />

            <Route path="/manager/absences" element={<AbsencesPage />} />
            <Route path="/manager/loans" element={<LoansPage />} />
            <Route path="/manager/questions" element={<QuestionPage />} />
            <Route
              path="/manager/employees/:id"
              element={<ViewEmployeePage />}
            />
            {/* La gestión de roles vive ahora en Configuración; se redirige
              para no romper los enlaces que alguien tuviera guardados. */}
            <Route
              path="/manager/roles"
              element={<Navigate to="/settings" replace />}
            />
            <Route path="/manager/organigrama" element={<OrgChartPage />} />
            <Route
              path="/manager/performance/:id"
              element={<ViewPerformancePage />}
            />
            {/* Ruta anterior con typo; se conserva para no romper enlaces guardados. */}
            <Route
              path="/manager/perfornance/:id"
              element={<PerformanceRedirect />}
            />

            <Route path="/manager/loan/:id" element={<ViewLoanPage />} />
            <Route path="/manager/psicometria" element={<PsychometricPage />} />
            <Route
              path="/manager/psicometria/prueba/:id"
              element={<PsychometricTestEditorPage />}
            />
            <Route
              path="/manager/psicometria/aplicacion/:id"
              element={<PsychometricAssignmentPage />}
            />
            <Route path="/manager/auditoria" element={<AuditPage />} />
            <Route path="/manager/reportes" element={<ReportsPage />} />
            <Route
              path="/manager/automatizaciones"
              element={<AutomationsPage />}
            />
            <Route
              path="/manager/automatizaciones/:id"
              element={<AutomationEditorPage />}
            />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/payroll/new/:id" element={<NewPayrollPage />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />

          {/* Test */}
          <Route path="/ui" element={<UILibraryPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default AppRouter;
