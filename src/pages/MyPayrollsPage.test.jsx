import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MyPayrollsPage from './MyPayrollsPage';
import Employee_PayrollApi from '../api/Employee_PayrollApi';

vi.mock('../api/Employee_PayrollApi', () => ({
  default: { Search: vi.fn() },
}));
vi.mock('../context/AppContext', () => ({
  useAppContext: () => ({ user: { id: 'u-1' } }),
}));
vi.mock('../Components/organisms/TablePayrollsData', () => ({
  default: ({ items }) => (
    <ul>
      {items.map((p) => (
        <li key={p.id}>{`planilla-${p.id}`}</li>
      ))}
    </ul>
  ),
}));
vi.mock('../Components/OffCanvasLarge', () => ({ default: () => null }));
vi.mock('recharts', () => {
  const Vacio = () => null;
  const Contenedor = ({ children }) => <div>{children}</div>;
  return {
    ResponsiveContainer: Contenedor,
    LineChart: Vacio,
    Line: Vacio,
    XAxis: Vacio,
    YAxis: Vacio,
    Tooltip: Vacio,
    CartesianGrid: Vacio,
    BarChart: Vacio,
    Bar: Vacio,
    Legend: Vacio,
  };
});

const datos = [
  { id: 1, payrollData: { payrollType: 'Semanal' } },
  { id: 2, payrollData: { payrollType: 'Mensual' } },
  { id: 3, payrollData: { payrollType: 'Mensual' } },
];

describe('MyPayrollsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Employee_PayrollApi.Search.mockResolvedValue({ data: datos });
  });

  it('muestra todas las planillas del colaborador al cargar', async () => {
    render(<MyPayrollsPage />);

    await waitFor(() => expect(screen.getByText('planilla-1')).toBeInTheDocument());
    expect(screen.getByText('planilla-2')).toBeInTheDocument();
    expect(screen.getByText('planilla-3')).toBeInTheDocument();
    expect(Employee_PayrollApi.Search).toHaveBeenCalledWith({ employeeId: 'u-1' });
  });

  it('al filtrar por tipo muestra solo las planillas de ese tipo', async () => {
    const user = userEvent.setup();
    render(<MyPayrollsPage />);
    await screen.findByText('planilla-1');

    await user.selectOptions(screen.getByRole('combobox'), 'Mensual');

    expect(screen.queryByText('planilla-1')).not.toBeInTheDocument();
    expect(screen.getByText('planilla-2')).toBeInTheDocument();
    expect(screen.getByText('planilla-3')).toBeInTheDocument();
  });

  it('al volver a "Todos" recupera la lista completa', async () => {
    const user = userEvent.setup();
    render(<MyPayrollsPage />);
    await screen.findByText('planilla-1');

    await user.selectOptions(screen.getByRole('combobox'), 'Semanal');
    expect(screen.queryByText('planilla-2')).not.toBeInTheDocument();

    await user.selectOptions(screen.getByRole('combobox'), 'Todos');
    expect(screen.getByText('planilla-2')).toBeInTheDocument();
  });
});
