import { describe, it, expect } from 'vitest';
import { aPayloadDeProspecto } from './leadPayload';

const completo = {
  nombre: '  Ana Rodríguez ',
  empresa: ' Grupo Demo S.A. ',
  email: ' ana@demo.com ',
  telefono: ' 8888-8888 ',
  tamano: '26 a 100 colaboradores',
  mensaje: '  Quiero automatizar la planilla.  ',
};

describe('aPayloadDeProspecto', () => {
  it('mapea los campos del formulario a los nombres de la API', () => {
    expect(aPayloadDeProspecto(completo)).toEqual({
      name: 'Ana Rodríguez',
      company: 'Grupo Demo S.A.',
      email: 'ana@demo.com',
      phone: '8888-8888',
      companySize: '26 a 100 colaboradores',
      message: 'Quiero automatizar la planilla.',
      website: '',
    });
  });

  it('envía teléfono y mensaje como null cuando están vacíos o solo con espacios', () => {
    const payload = aPayloadDeProspecto({ ...completo, telefono: '   ', mensaje: '' });

    expect(payload.phone).toBeNull();
    expect(payload.message).toBeNull();
  });

  it('conserva teléfono y mensaje cuando tienen contenido', () => {
    const payload = aPayloadDeProspecto(completo);

    expect(payload.phone).toBe('8888-8888');
    expect(payload.message).toBe('Quiero automatizar la planilla.');
  });

  it('trata los campos ausentes como vacíos sin lanzar error', () => {
    expect(aPayloadDeProspecto({})).toEqual({
      name: '',
      company: '',
      email: '',
      phone: null,
      companySize: '',
      message: null,
      website: '',
    });
  });

  it('manda website vacío cuando el formulario no lo trae', () => {
    expect(aPayloadDeProspecto(completo).website).toBe('');
  });

  it('manda website tal cual lo recibe, sin recortar', () => {
    expect(aPayloadDeProspecto({ ...completo, website: ' http://spam.test ' }).website).toBe(
      ' http://spam.test ',
    );
  });

  it('no lanza error sin argumentos', () => {
    expect(() => aPayloadDeProspecto()).not.toThrow();
  });
});
