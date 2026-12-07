# 6. Sistema de diseño

La interfaz sigue **Fluent 2** (Microsoft) adaptado con un acento violeta. Todo se
define con tokens en `src/index.css` (bloque `@theme` de Tailwind v4). Las reglas
completas para editar UI están en el agente `.claude/agents/ui-design.md`, y la
vitrina viva en la ruta `/ui`.

## 6.1 Regla principal

**Usa siempre tokens, nunca colores hardcodeados.** Así la marca, el tema elegido
por el usuario y el modo oscuro se propagan solos.

## 6.2 Tokens

| Grupo | Tokens | Uso |
|-------|--------|-----|
| Marca | `brand` (`#0F6CBD`), `brand-hover`, `brand-pressed`, `brand-selected`, `brand-tint`, `brand-subtle`, rampa `brand-50…900` | Acción primaria, enlaces, estado activo, foco |
| Acento | `accent` (`#7C3AED`), `accent-strong`, `accent-tint` | Degradados azul→violeta (`bg-linear-to-r from-brand to-accent`) en sidebar, banners, navbar, footer y franja de modales |
| Neutrales | `canvas`, `surface`, `surface-alt`, `stroke`, `stroke-soft` | Fondo, tarjetas, bordes |
| Texto | `ink`, `ink-secondary`, `ink-muted`, `ink-disabled` | Jerarquía tipográfica |
| Navegación | `nav` | Barra oscura en ambos temas |

Colores **semánticos** se conservan: verde = éxito o dinero, rojo = peligro,
ámbar = advertencia.

## 6.3 Forma y tipografía

- Radios: **4 px** controles (`rounded-md`), **8 px** tarjetas y modales
  (`rounded-xl`). `rounded-full` solo en avatares e insignias.
- Tipografía **Segoe UI**; encabezados en `font-semibold`.
- Elevación: `shadow-sm` < `shadow-md` < `shadow-lg` < `shadow-xl`.
- Foco accesible: `focus-visible:ring-2 focus-visible:ring-brand`.

## 6.4 Modo claro / oscuro y personalización

- Modo oscuro por clase `.dark` en `<html>`; el bloque `.dark { … }` redefine los
  neutrales. Hay un script anti-parpadeo en `index.html`.
- `ThemeToggle.jsx` cambia el modo y lo persiste.
- `useTheme` aplica paletas del catálogo `src/data/temas.js`.
- `useUserPreferences` aplica, por usuario, tema, modo (`light|dark|system`),
  color de acento (sobrescribe `--color-accent` y `--color-accent-strong`) e imagen
  de portada. Se guarda en la API y se cachea en `localStorage` (`rh:prefs`) solo
  para evitar parpadeo.

## 6.5 Atomic Design

| Nivel | Carpeta | Ejemplos |
|-------|---------|----------|
| Primitivos | `src/Components/*.jsx` | `PrimaryButton`, `SecondaryButton`, `IconButton`, `TextInput`, `SelectInput`, `CheckBoxInput`, `RadioInput`, `DateInput`, `TimeInput`, `Card`, `Badge`, `Label`, `ErrorText`, `Divider`, `PageTitle`, `SectionTitle`, `OffCanvas`, `ThemeToggle` |
| Átomos | `atoms/` | `fieldClasses.js` (clases compartidas de campos) |
| Moléculas | `molecules/` | `Tabs`, `HelpButton`, `DropdownMenu`, insignias de estado, `LikertScale`, `EmployeeAvatar` |
| Organismos | `organisms/` | Tablas, formularios, paneles de expediente, constructores de automatización |
| Plantillas | `templates/` | `ObjetiveLayout`, `QuestionsLayout` |
| Páginas | `pages/` | Una por ruta |

## 6.6 Estándares de componentes

- **Tablas:** `thead` con `bg-surface-alt text-ink-secondary`, cuerpo
  `divide-stroke-soft`, filas `hover:bg-canvas`. Una regla global en `index.css`
  pone la línea de acento violeta bajo la cabecera.
- **Drawers:** superficie clara Fluent; los formularios dentro usan los primitivos.
- **Páginas de módulo:** `PageTitle` + `HelpButton`, tarjetas de resumen, `Tabs`,
  tabla con acciones (ver, editar, eliminar), `useConfirm` para lo destructivo,
  skeletons mientras carga y estado vacío con llamada a la acción. Las páginas de
  KPIs, Preguntas y Psicometría son la referencia.
