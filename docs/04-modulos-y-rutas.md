# 4. Módulos y rutas

Fuente: `src/router/AppRouter.jsx`, `src/layouts/ManagerSideBar.jsx` y
`src/layouts/NavBar.jsx`.

## 4.1 Mapa de rutas

### Público (`PublicLayout`)

| Ruta | Página |
|------|--------|
| `/` | `public/LandingPage` |
| `/caracteristicas` | `public/FeaturesPage` |
| `/como-funciona` | `public/HowItWorksPage` |
| `/precios` | `public/PricingPage` |
| `/contacto` | `public/ContactPage` |

### Acceso (sin layout)

| Ruta | Página |
|------|--------|
| `/login` | `LoginPage` |
| `/select-company` | `SelectCompanyPage` (elegir o crear empresa) |
| `/register` | `RegisterPage` |
| `/invite/:token` | `AcceptInvitePage` |
| `/ui` | `UILibraryPage` (showcase del sistema de diseño) |
| `*` | `NotFoundPage` |

### Portal del empleado (`MainLayout` + `NavBar`)

| Ruta | Página | Menú |
|------|--------|------|
| `/my-profile` | `MyProfilePage` | Mi perfil |
| `/messages` | `MessagesPage` | Mensajes |
| `/my-kpis` | `MyKPIs` | KPIs |
| `/my-evaluations` | `MyPsychometricsPage` | Evaluaciones |
| `/my-evaluations/:id` | `TakePsychometricPage` | — |
| `/my-comissions` | `MyComissionsPage` | Comisiones |
| `/my-loans` | `MyLoansPage` | Préstamos |
| `/my-payrolls` | `MyPayrollsPage` | Comprobantes |

### Panel de gestión (`ManagerLayout` + `ManagerSideBar`, rol `Admin`)

El menú lateral es un acordeón por áreas (se recuerda la sección abierta en
`localStorage`, clave `sidebar-seccion`).

| Área | Ruta | Página |
|------|------|--------|
| Resumen | `/manager` | `ManagerPage` (dashboard) |
| Personal | `/manager/employees` | `EmployeesPage` |
| | `/manager/employees/:id` | `ViewEmployeePage` |
| | `/manager/actions` | `ActionsPage` |
| | `/manager/absences` | `AbsencesPage` |
| | `/manager/organigrama` | `OrgChartPage` |
| Compensación | `/manager/payroll` | `PayrollPage` |
| | `/manager/payroll/:id` | `PayrollView` |
| | `/payroll/new/:id` | `NewPayrollPage` |
| | `/manager/loans` | `LoansPage` |
| | `/manager/loan/:id` | `ViewLoanPage` |
| Desempeño | `/manager/kpis` | `KPIPage` |
| | `/manager/questions` | `QuestionPage` |
| | `/manager/performance/:id` | `ViewPerformancePage` |
| | `/manager/psicometria` | `PsychometricPage` |
| | `/manager/psicometria/prueba/:id` | `PsychometricTestEditorPage` |
| | `/manager/psicometria/aplicacion/:id` | `PsychometricAssignmentPage` |
| Operación | `/manager/reportes` | `ReportsPage` |
| | `/manager/automatizaciones` | `AutomationsPage` |
| | `/manager/automatizaciones/:id` | `AutomationEditorPage` (`nueva` = alta) |
| Mi cuenta | `/my-profile`, `/messages` | (rutas del portal) |
| Configuración | `/manager/auditoria` | `AuditPage` |
| | `/settings` | `SettingsPage` |

Redirecciones heredadas: `/manager/roles` → `/settings`;
`/manager/perfornance/:id` (typo antiguo) → `/manager/performance/:id`.

## 4.2 Módulos

Cada fila indica dónde vive el módulo. Las reglas de negocio están en
`Human-Resources-API/docs/05-modulos.md`.

| Módulo | Páginas | Componentes clave | Cliente API | Hooks / utils |
|--------|---------|-------------------|-------------|---------------|
| Sesión y empresas | Login, Register, SelectCompany, AcceptInvite | `GoogleButton`, `CompanySwitcher`, `CompanyInvitations`, `LinkedAccounts` | `authApi`, `invitationsApi` | `AppContext` |
| Colaboradores | Employees, ViewEmployee, MyProfile | `EmployeesTable`, `EmployeesAdd`, `EmployeeEdit`, `EmployeeProfileHeader`, `EmployeeTimeline`, `EmployeeDocuments`, `AvatarUpload` | `employeesApi`, `salaryApi`, `courseApi`, `certificationApi`, `awardsApi`, `contactEmergenciesApi`, `FileApi` | `useEmployeeView`, `useProfilePhoto`, `useEmployeePhotos`, `perfilPdf.js` |
| Acciones de personal | Actions | `ActionTable`, `ActionAdd`, `ActionEdit`, `ActionView`, `ActionStatusBadge` | `actionApi`, `actionTypeApi` | |
| Ausencias y vacaciones | Absences, MyProfile | `AbsenceCalendar`, `AbsenceStats`, `AbsenceTable`, `VacationsAdd`, `VacationsSummary` | `absencesApi`, `vacationsApi` | `useAbsences`, `vacationStatus.js` |
| Organigrama | OrgChart, ViewEmployee | `OrgChart` (React Flow), `DepartamentEdit`, `EmployeeOrgChartPanel` | `departamentApi` | |
| Planilla | Payroll, PayrollView, NewPayroll, MyPayrolls | `PayrollListTable`, `PayrollGenerate`, `PayrollQuickAdd`, `PayrollPendingPicker`, `PayrollResumeTable`, `PayrollStatusBadge` | `payrollApi`, `Employee_PayrollApi`, `extrasApi`, `extraType` | `usePayrollData`, `usePayrollCalculations`, `useLatestSalaryMap`, `tarifas.js`, `liquidables.js`, `formatMoney.js` |
| Préstamos | Loans, ViewLoan, MyLoans | `LoansAdd`, `LoanEdit`, `PaymentAdd`, `PaymentTable`, `EmployeeLoansPanel` | `loansApi`, `paymentsApi` | `loanStatus.js` |
| Comisiones | MyComissions | `ComissionTable`, `ComissionAdd` | `comissionsApi` | |
| KPIs | KPI, MyKPIs, ViewPerformance | `ObjetivesTable`, `AddObjetive`, `Add_User_Objetive`, `CategoryTable`, `KPISChart` | `kpiApi`, `ObjetiveCategories`, `user_objetiveApi`, `resultsApi` | |
| Preguntas | Question | `AddQuestion`, `Add_User_Question`, `AnswersTable` | `questionsApi`, `QuestionCategories`, `user_questionApi`, `answersApi` | |
| Psicometría | Psychometric*, MyPsychometrics, TakePsychometric | `organisms/psychometrics/*`, `LikertScale`, `PsychometricStatusBadge` | `psychometricTestsApi`, `psychometricAssignmentsApi` | `psychometricStatus.js` |
| Mensajería | Messages | `organisms/messaging/*` (`ConversationList`, `MessageThread`, `NewConversationForm`, `ChatWidget`) | `messagingApi` | `useUnreadMessages` |
| Reportes | Reports | Catálogo declarativo en `data/reportes.js` | varios | `csv.js` |
| Auditoría | Audit | | `auditApi` | |
| Automatizaciones | Automations, AutomationEditor | `organisms/automations/*` (`ConditionBuilder`, `ActionBuilder`, `AutomationRunsTable`) | `automationsApi` | `automations.js` |
| Configuración | Settings | `ThemeSettings`, `AiSettings`, `EmailSettings`, `WebhookSettings`, `McpSettings`, `RolesSettings`, `CompanyInvitations` | `emailSettingsApi`, `webhooksApi`, `mcpApi`, `roles` | `data/temas.js`, `data/webhooks.js`, `data/mcp.js`, `data/roles.js` |
| Preferencias | MyProfile | `ProfileCustomization` | `userPreferencesApi`, `FileApi` | `useUserPreferences`, `useTheme`, `useProfileBackground` |
| IA | Expediente, Reportes, Ausencias | `AiAssistPanel`, `AiSettings` | `iaClient` | `data/modelosIa.js`, `data/promptsIa.js` |
| Notificaciones | Barra superior | `NotificationsPanel`, `CertificationExpiryAlert` | varios | `useNotifications`, `certificaciones.js` |
| Ayuda | Todas | `HelpButton`, `HelpDrawer` | — | `data/help.js` |
| Sitio público | public/* | `molecules/marketing/*`, `organisms/marketing/*`, `Seo` | — | `data/marketing.js` |

## 4.3 Componentes incompletos conocidos

`ComissionView`, `AddExtra`, `ExtrasTable` y `DesactivateUser` son stubs que
devuelven fragmentos vacíos. Completarlos o eliminarlos está en la hoja de ruta.
