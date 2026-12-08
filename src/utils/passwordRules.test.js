import { describe, it, expect } from 'vitest';
import {
  contrasenaValida,
  evaluarReglasContrasena,
  reglasIncumplidas,
  REGLAS_CONTRASENA,
} from './passwordRules';

const TODAS = 'Abcdef1!';

describe('passwordRules — reglas de Identity por defecto', () => {
  it('define las cinco reglas en el orden esperado', () => {
    expect(REGLAS_CONTRASENA.map((r) => r.id)).toEqual([
      'longitud',
      'digito',
      'mayuscula',
      'minuscula',
      'simbolo',
    ]);
  });

  it('una contraseña que cumple todo no tiene reglas incumplidas', () => {
    expect(reglasIncumplidas(TODAS)).toEqual([]);
    expect(contrasenaValida(TODAS)).toBe(true);
  });

  it('una cadena vacía incumple las cinco reglas', () => {
    expect(reglasIncumplidas('')).toHaveLength(5);
    expect(contrasenaValida('')).toBe(false);
  });

  it('nula o indefinida se trata como vacía', () => {
    expect(reglasIncumplidas(null)).toHaveLength(5);
    expect(reglasIncumplidas(undefined)).toHaveLength(5);
  });

  it('exige al menos 6 caracteres, y 6 exactos cuentan', () => {
    expect(reglasIncumplidas('Ab1!cd')).toEqual([]); // 6
    expect(reglasIncumplidas('Ab1!c')).toEqual(['Al menos 6 caracteres']); // 5
  });

  it('pide un número', () => {
    expect(reglasIncumplidas('Abcdef!')).toEqual(['Un número']);
  });

  it('pide una mayúscula, también con letras acentuadas', () => {
    expect(reglasIncumplidas('abcdef1!')).toEqual(['Una letra mayúscula']);
    expect(reglasIncumplidas('Ábcdef1!')).toEqual([]);
  });

  it('pide una minúscula', () => {
    expect(reglasIncumplidas('ABCDEF1!')).toEqual(['Una letra minúscula']);
  });

  it('pide un símbolo: ni letra ni número', () => {
    expect(reglasIncumplidas('Abcdef12')).toEqual(['Un símbolo, como ! # o *']);
    expect(reglasIncumplidas('Abcdef1 ')).toEqual([]); // el espacio cuenta como símbolo
  });

  it('informa solo lo que falta, en español', () => {
    expect(reglasIncumplidas('abcdef')).toEqual([
      'Un número',
      'Una letra mayúscula',
      'Un símbolo, como ! # o *',
    ]);
  });
});

describe('evaluarReglasContrasena — estado de cada regla', () => {
  it('marca cada regla según la contraseña, para pintarla en vivo', () => {
    const estado = evaluarReglasContrasena('abc');

    expect(estado.find((r) => r.id === 'minuscula').cumple).toBe(true);
    expect(estado.find((r) => r.id === 'longitud').cumple).toBe(false);
    expect(estado.find((r) => r.id === 'digito').cumple).toBe(false);
    expect(estado).toHaveLength(5);
  });

  it('todas las reglas quedan en cumple con una contraseña válida', () => {
    expect(evaluarReglasContrasena(TODAS).every((r) => r.cumple)).toBe(true);
  });
});
