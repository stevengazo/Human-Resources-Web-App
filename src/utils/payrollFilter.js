import { PAYROLL_STATUS } from '../Components/molecules/PayrollStatusBadge';

/**
 * Estado efectivo de una planilla. El backend puede no enviarlo: en ese caso
 * se trata como borrador (valor por omisión).
 */
export const estadoDePlanilla = (planilla) =>
  planilla?.status ?? PAYROLL_STATUS.DRAFT;

/**
 * Filtra planillas por estado y por texto libre. El texto se compara contra
 * el código, el tipo, la descripción y el estado, sin distinguir mayúsculas.
 * Función pura: no depende de React ni del DOM.
 *
 * @param {Array<object>} planillas
 * @param {{ search?: string, estado?: string }} [filtros]
 *   `estado` = 'Todas' (o vacío) no filtra por estado.
 * @returns {Array<object>}
 */
export const filtrarPlanillas = (planillas, { search = '', estado = 'Todas' } = {}) => {
  const texto = search.trim().toLowerCase();

  return (planillas ?? []).filter((p) => {
    const estadoP = estadoDePlanilla(p);

    if (estado && estado !== 'Todas' && estadoP !== estado) return false;
    if (!texto) return true;

    return [String(p.payrollId ?? ''), p.payrollType ?? '', p.payrollDescription ?? '', estadoP]
      .join(' ')
      .toLowerCase()
      .includes(texto);
  });
};
