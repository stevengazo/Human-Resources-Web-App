import { describe, it, expect } from 'vitest';
import { formatMoney } from './formatMoney';

// Node/ICU usa espacio no separador (U+00A0) como separador de miles en es-CR.
// Se normaliza cualquier espacio a un espacio ASCII para que la prueba no
// dependa del carácter exacto que emita el runtime.
const normalizar = (texto) => texto.replace(/\s/g, ' ');

describe('formatMoney', () => {
  it('formatea cero con dos decimales y el símbolo de colón', () => {
    expect(normalizar(formatMoney(0))).toBe('₡0,00');
  });

  it('usa cero por defecto cuando no recibe valor', () => {
    expect(normalizar(formatMoney())).toBe('₡0,00');
  });

  it('trata null como cero', () => {
    expect(normalizar(formatMoney(null))).toBe('₡0,00');
  });

  it('separa miles y muestra siempre dos decimales', () => {
    expect(normalizar(formatMoney(1234.5))).toBe('₡1 234,50');
  });

  it('acepta montos en texto', () => {
    expect(normalizar(formatMoney('1000'))).toBe('₡1 000,00');
  });

  it('formatea montos negativos', () => {
    expect(normalizar(formatMoney(-1234.5))).toBe('₡-1 234,50');
  });

  it('redondea a dos decimales', () => {
    expect(normalizar(formatMoney(1.004))).toBe('₡1,00');
    expect(normalizar(formatMoney(1.005))).toBe('₡1,01');
    expect(normalizar(formatMoney(1.006))).toBe('₡1,01');
  });

  it('muestra NaN para texto que no es número', () => {
    expect(normalizar(formatMoney('abc'))).toBe('₡NaN');
  });
});
