import { describe, it, expect } from 'vitest';
import { destinoTrasCambiarEmpresa } from './companyRedirect';

describe('destinoTrasCambiarEmpresa', () => {
  it('un Admin que estaba en el panel vuelve a /manager', () => {
    expect(
      destinoTrasCambiarEmpresa({ roles: ['Admin'], rutaActual: '/manager/employees' }),
    ).toBe('/manager');
  });

  it('un Admin en la raíz del panel también vuelve a /manager', () => {
    expect(destinoTrasCambiarEmpresa({ roles: ['Admin'], rutaActual: '/manager' })).toBe('/manager');
  });

  it('un Admin que estaba fuera del panel va a su perfil', () => {
    expect(destinoTrasCambiarEmpresa({ roles: ['Admin'], rutaActual: '/my-profile' })).toBe(
      '/my-profile',
    );
  });

  it('un colaborador va a su perfil aunque estuviera en /manager', () => {
    expect(
      destinoTrasCambiarEmpresa({ roles: ['Employee'], rutaActual: '/manager/employees' }),
    ).toBe('/my-profile');
  });

  it('decide con los roles de la sesión nueva: sin Admin no entra al panel', () => {
    expect(
      destinoTrasCambiarEmpresa({ roles: [], rutaActual: '/manager' }),
    ).toBe('/my-profile');
  });

  it('sin roles ni ruta cae en /my-profile', () => {
    expect(destinoTrasCambiarEmpresa()).toBe('/my-profile');
    expect(destinoTrasCambiarEmpresa({ roles: undefined })).toBe('/my-profile');
  });

  it('una ruta que solo empieza parecido a /manager no cuenta', () => {
    expect(
      destinoTrasCambiarEmpresa({ roles: ['Admin'], rutaActual: '/managers' }),
    ).toBe('/my-profile');
  });
});
