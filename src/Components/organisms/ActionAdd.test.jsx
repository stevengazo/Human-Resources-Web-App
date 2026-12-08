import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ActionAdd from './ActionAdd';
import actionApi from '../../api/actionApi';
import actionTypeApi from '../../api/actionTypeApi';
import EmployeeApi from '../../api/employeesApi';

vi.mock('../../api/actionApi', () => ({
  default: { createAction: vi.fn() },
}));
vi.mock('../../api/actionTypeApi', () => ({
  default: { getAllActionTypes: vi.fn() },
}));
vi.mock('../../api/employeesApi', () => ({
  default: { getAllEmployees: vi.fn() },
}));
vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const GUID = '3f1c2d4e-0000-4000-8000-000000000042';

describe('ActionAdd', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    actionTypeApi.getAllActionTypes.mockResolvedValue({
      data: [{ actionTypeId: 3, name: 'Amonestación' }],
    });
    actionApi.createAction.mockResolvedValue({ data: {} });
    EmployeeApi.getAllEmployees.mockResolvedValue({ data: [] });
  });

  it('envía el userId como texto y el actionTypeId como número', async () => {
    const user = userEvent.setup();
    render(<ActionAdd userId={GUID} author={{ userName: 'rh' }} />);

    await screen.findByRole('option', { name: 'Amonestación' });
    await user.selectOptions(screen.getByRole('combobox'), '3');
    await user.click(screen.getByRole('button', { name: 'Agregar acción' }));

    await waitFor(() => expect(actionApi.createAction).toHaveBeenCalledTimes(1));
    const payload = actionApi.createAction.mock.calls[0][0];
    expect(payload.userId).toBe(GUID);
    expect(typeof payload.userId).toBe('string');
    expect(payload.actionTypeId).toBe(3);
    expect(typeof payload.actionTypeId).toBe('number');
    expect(payload.createdBy).toBe('rh');
  });

  it('no envía la acción si falta el tipo', async () => {
    const user = userEvent.setup();
    render(<ActionAdd userId={GUID} />);

    await screen.findByRole('option', { name: 'Amonestación' });
    await user.click(screen.getByRole('button', { name: 'Agregar acción' }));

    expect(actionApi.createAction).not.toHaveBeenCalled();
  });
});
