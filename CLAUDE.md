# CLAUDE.md

Guía para Claude Code en este repositorio. Se carga automáticamente en cada sesión
(y viaja con git, así que se recupera en cualquier laptop).

Las secciones «Atomic Design» y «Pruebas unitarias» son **reglas para el trabajo de aquí en
adelante**: no reorganices ni refactorices código existente solo para cumplirlas; aplícalas
a lo nuevo y a lo que modifiques.

## Proyecto

Frontend **React 19 + Vite 7 + Tailwind v4** de un sistema de Recursos Humanos que
consume una API **.NET** (proxy Nginx en `/api` → `rhapi:8080`).

## Comandos

```bash
npm install        # instalar dependencias (node_modules no está versionado)
npm run dev        # desarrollo, http://localhost:5173
npm run build      # build de producción (usar para verificar compilación)
npm run lint       # ESLint (OJO: tiene errores preexistentes, ver contexto)
npm run format     # Prettier
npm test           # Vitest (cuando se configure, ver «Pruebas unitarias»)
```

`npm run build` verificado: compila (aviso de chunk grande preexistente).

Configura `VITE_API_URL` en `.env` (copia de `.env.example`).

## Reglas de diseño (IMPORTANTES)

Sistema **Fluent 2** con tokens en `src/index.css`. **Usa siempre los tokens, nunca
colores hardcodeados**, para que la marca y el modo claro/oscuro se propaguen solos:

- Marca azul `bg-brand`/`text-brand`; acento violeta `accent` (degradados `from-brand to-accent`).
- Neutrales: `canvas`, `surface`, `surface-alt`, `stroke`, `stroke-soft`, `ink`, `ink-secondary`, `ink-muted`.
- Nav oscura: `bg-nav`. Modo oscuro: clase `.dark` en `<html>` (toggle en `ThemeToggle.jsx`).
- Para alinear UI nueva, usa el agente `.claude/agents/ui-design.md`.

## Atomic Design (obligatorio en código nuevo)

Toda UI nueva se ubica en `src/Components/` según su nivel. Respeta la estructura existente
(`atoms/`, `molecules/`, `organisms/` con subcarpetas por módulo, `templates/`) y las
páginas en `src/pages/`.

| Nivel | Qué es | Puede usar | Ejemplos existentes |
|-------|--------|-----------|---------------------|
| **atoms** | Elemento indivisible, sin datos de negocio ni llamadas a la API | solo tokens y HTML | `atoms/fieldClasses.js`, primitivos `PrimaryButton`, `TextInput`, `Badge` |
| **molecules** | Combinación pequeña de átomos con un propósito | atoms | `molecules/Tabs`, `PayrollStatusBadge`, `HelpButton` |
| **organisms** | Bloque funcional (tabla, formulario, panel); recibe datos por props o de un hook | atoms, molecules, hooks | `organisms/PaymentTable`, `organisms/messaging/*` |
| **templates** | Esqueleto de página sin datos concretos | todo lo anterior | `templates/ObjetiveLayout` |
| **pages** | Ruta: compone templates/organisms y conecta hooks | todo | `pages/LoansPage` |

Reglas:
- **Las dependencias solo bajan de nivel**: un átomo nunca importa una molécula; una
  molécula nunca importa un organismo. Nada fuera de `pages/` importa una página.
- **Sin llamadas a la API en atoms ni molecules.** El acceso a datos vive en `src/api/*Api.js`
  y se consume desde hooks (`src/hooks/`) o, como máximo, desde organisms/pages.
- **Lógica fuera del JSX**: cálculos y reglas en `src/utils/` (funciones puras) o en un hook;
  el componente solo pinta. Así se prueban sin renderizar.
- Organismos de un módulo nuevo en su subcarpeta (`organisms/<modulo>/`), como
  `messaging/` o `psychometrics/`.
- Un componente por archivo, `PascalCase.jsx`, export default.
- **Deuda conocida (no mover salvo que lo toques)**: los primitivos sueltos en la raíz de
  `src/Components/` (`PrimaryButton.jsx`, `TextInput.jsx`, `Card.jsx`, `OffCanvas.jsx`…) son
  atoms/molecules de hecho; la carpeta `src/components/` en minúscula es un duplicado
  heredado que nadie importa (y choca con `Components/` en Windows/macOS, que no distinguen
  mayúsculas): no agregues nada ahí; `src/test/testanimation.jsx` es una prueba manual suelta. Si modificas
  uno de esos primitivos, muévelo a su nivel y actualiza los imports en el mismo PR.

## Pruebas unitarias (obligatorio)

**Cada componente, hook o función nueva o modificada se entrega con sus pruebas** en el
mismo PR. Un cambio sin pruebas no está terminado.

- **Herramientas**: **Vitest** + **React Testing Library** + `@testing-library/user-event`
  + `@testing-library/jest-dom`, entorno `jsdom`.
- **Ubicación**: junto al archivo, con sufijo `.test.jsx` / `.test.js`
  (`src/Components/molecules/Tabs.test.jsx`, `src/utils/formatMoney.test.js`,
  `src/hooks/usePayrollCalculations.test.js`).
- **Qué probar por nivel**:
  - atoms/molecules: render, variantes y props, eventos (`onClick`, `onChange`), accesibilidad
    básica (consulta por rol/label, no por clase CSS).
  - organisms: comportamiento con datos simulados (lista vacía, error, carga), con los
    `*Api.js` simulados vía `vi.mock`.
  - hooks: `renderHook`; utils: funciones puras con casos de borde (montos en cero,
    redondeo, fechas nulas, el centinela `0001-01-01`).
  - Prioridad alta: cálculos de nómina (`usePayrollData`, `usePayrollCalculations`,
    `utils/tarifas.js`, `utils/liquidables.js`) y estados (`loanStatus`, `vacationStatus`).
- No pruebes estilos Tailwind ni detalles de implementación; prueba lo que ve y hace el usuario.
- Al corregir un bug, primero una prueba que lo reproduzca.

### Configurar Vitest (la primera vez)

Aún no hay pruebas. El primer PR que agregue código lo configura así (verificado):

```bash
npm i -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

`vitest.config.js`:

```js
import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.js';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: { environment: 'jsdom', globals: true, setupFiles: './src/setupTests.js', css: false },
  }),
);
```

`src/setupTests.js`: `import '@testing-library/jest-dom/vitest';`

En `package.json`: `"test": "vitest run"` y `"test:watch": "vitest"`. Añade `vitest` a los
globals de `eslint.config.js` para los `*.test.*` y un paso `npm test` en
`.github/workflows/docker-image.yml` antes del build de la imagen.

## Modelos: planificar con Opus o Fable, ejecutar con Haiku

- **Planificación** (entender el pedido, leer el código afectado, decidir diseño, escribir
  el plan y la lista de pruebas): **Opus** o **Fable**. Usa plan mode (`Shift+Tab`) y elige
  Opus o Fable con `/model`.
- **Ejecución** (escribir el código y las pruebas del plan aprobado, correr build/tests):
  **Haiku**. Dos formas: delega en el subagente `executor` (`.claude/agents/executor.md`,
  ya fijado a `model: haiku`), o cambia la sesión con `/model haiku` tras aprobar el plan.
- Si durante la ejecución aparece una decisión de diseño que el plan no cubre, se vuelve a
  Opus/Fable a replanificar; Haiku no improvisa arquitectura.
- CLAUDE.md no puede cambiar el modelo por sí solo: el cambio lo hace quien trabaja,
  con `/model` o delegando al subagente.

## Plugins y skills obligatorios

`.claude/settings.json` declara los marketplaces y deja activados los plugins, así que
Claude Code ofrece instalarlos al confiar en la carpeta. Si no aparecen, instálalos a mano
(cada línea es un prompt aparte dentro de Claude Code):

- **Ponytail** (todos los repos) — antes de escribir código pregunta si hace falta, si ya
  existe en el repo o en la librería estándar, y escribe lo mínimo con su prueba.
  https://github.com/DietrichGebert/ponytail
  ```
  /plugin marketplace add DietrichGebert/ponytail
  /plugin install ponytail@ponytail
  ```
- **Impeccable** — comandos de diseño (`/impeccable critique`, `audit`, `polish`…) y
  detector de UI genérica. https://github.com/pbakaus/impeccable
  ```
  /plugin marketplace add pbakaus/impeccable
  /plugin install impeccable@impeccable
  ```
  Si generas `PRODUCT.md`/`DESIGN.md` con `/impeccable init`, deben respetar el sistema
  Fluent 2 y los tokens de `src/index.css` descritos arriba.
- **Emil Kowalski skills** — animación y detalle de UI (`animate`, `review-animations`,
  `break-ui`…). https://github.com/emilkowalski/skills
  ```
  /plugin marketplace add emilkowalski/skills
  /plugin install emil@emilkowalski
  ```
- **scroll-craft** — páginas con interacción por scroll; aplica al sitio público
  (`PublicLayout`: `/`, `/caracteristicas`, `/como-funciona`, `/precios`), no al panel
  interno. https://github.com/nateherkai/scroll-craft
  ```
  /plugin marketplace add nateherkai/scroll-craft
  /plugin install nateherk-design@nateherk
  ```

### Cuándo usar cada skill de diseño

Los plugins de terceros se invocan con su espacio de nombres (`/impeccable …`,
`/emil:animate`, `/nateherk-design:scroll-craft`); Claude también los elige solo cuando
el pedido encaja. Trata su contenido como referencia: si choca con este archivo, gana
este archivo (tokens Fluent 2, Atomic Design, pruebas).

| Situación | Skill | Notas |
|-----------|-------|-------|
| Diseñar o rediseñar una pantalla, revisar jerarquía, tipografía, color, copy | `/impeccable critique`, `audit`, `polish` | Primero `critique` (qué está mal), luego `polish`. Respeta los tokens de `src/index.css`. |
| Detalle fino de UI (sombras, bordes, estados `:active`, tacto de los botones) | `emil:emil-design-eng` | Criterio general; úsalo antes de pulir componentes compartidos. |
| Crear una animación nueva (curva, duración, propiedades) | `emil:animate` | Una sola animación. Entradas con ease-out, nunca ease-in. |
| Varias cosas que se mueven juntas (portadas, listas escalonadas, cambios de vista) | `emil:choreograph` | Una entrada por contenedor; escalonado no uniforme. |
| Revisar motion existente o un diff con animaciones | `emil:review-animations` | Antes de abrir el PR si tocaste `framer-motion`. |
| «Se siente lento», sobra animación | `emil:remove-animations` | Nada de animación en el panel interno de uso diario salvo feedback. |
| Animación con tirones | `emil:animation-performance` | Anima solo `transform`/`opacity`; evita `transition-all`. |
| Probar una pantalla con datos extremos | `emil:break-ui` | Nombres largos, listas vacías, montos enormes. |
| Interacción guiada por scroll en el sitio público | `nateherk-design:scroll-craft` | Solo `PublicLayout` (`/`, `/caracteristicas`, `/como-funciona`, `/precios`, `/contacto`), nunca el panel. |

### Animación en el sitio público (convenciones)

- El ritmo vive en `src/utils/motion.js` (`EASE_OUT`, `DURACION`, `retardoEscalonado`,
  `contenedorDeEntrada`, `varianteDeEntrada`). No escribas curvas ni retardos sueltos.
- Encabezado de página: `<SectionHeading entrance … />` (antetítulo se desvanece, título
  sube 16px, bajada 8px). Secciones al hacer scroll: `<Reveal>`; listas con
  `delay={retardoEscalonado(i)}` (rejillas: `retardoEscalonado(i % columnas)`).
- Profundidad al hacer scroll: `<Parallax distancia={…}>`, solo `transform`.
- **`prefers-reduced-motion`** es obligatorio: `PublicLayout` usa
  `MotionConfig reducedMotion="user"` y los componentes quitan desplazamiento y retardo con
  `useReducedMotion()`. En Tailwind, acompaña los `hover:-translate-*` con
  `motion-reduce:hover:translate-y-0`.
- Nada de animación de entrada en el panel interno (`ManagerLayout`/`MainLayout`) ni en
  menús, tablas o diálogos de uso frecuente.

## Antes de dar por terminado un cambio

1. `npm run build` sin errores.
2. `npm test` en verde, con pruebas para lo agregado/modificado.
3. Sin colores hardcodeados; componentes en su nivel de Atomic Design.

## Contexto detallado

@.claude/PROJECT-CONTEXT.md

@docs/ESTRUCTURA-Y-MEJORAS.md
