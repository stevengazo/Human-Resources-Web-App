import {
  EASE_OUT,
  contenedorDeEntrada,
  formatearCifra,
  parseCifra,
  retardoEscalonado,
  varianteDeEntrada,
} from './motion';

describe('retardoEscalonado', () => {
  it('retardoEscalonado_PrimerElemento_EntraSinRetardo', () => {
    expect(retardoEscalonado(0)).toBe(0);
  });

  it('retardoEscalonado_Segundo_UsaElPaso', () => {
    expect(retardoEscalonado(1)).toBe(0.08);
  });

  it('retardoEscalonado_Lista_LosPasosSeAcortan', () => {
    const d = [1, 2, 3, 4].map((i) => retardoEscalonado(i, { max: 10 }));
    const pasos = d.slice(1).map((v, i) => v - d[i]);
    expect(pasos[0]).toBeGreaterThan(pasos[1]);
    expect(pasos[1]).toBeGreaterThan(pasos[2]);
  });

  it('retardoEscalonado_ListaLarga_SeCortaEnElTope', () => {
    expect(retardoEscalonado(40)).toBe(0.3);
    expect(retardoEscalonado(40, { max: 0.2 })).toBe(0.2);
  });

  it('retardoEscalonado_MovimientoReducido_DevuelveCero', () => {
    expect(retardoEscalonado(3, { reducido: true })).toBe(0);
  });

  it('retardoEscalonado_IndiceInvalido_DevuelveCero', () => {
    expect(retardoEscalonado(-2)).toBe(0);
    expect(retardoEscalonado(Number.NaN)).toBe(0);
    expect(retardoEscalonado(undefined)).toBe(0);
  });
});

describe('varianteDeEntrada', () => {
  it('varianteDeEntrada_Lead_ViajaMasQueElApoyo', () => {
    expect(varianteDeEntrada('lead').oculto.y).toBeGreaterThan(
      varianteDeEntrada('apoyo').oculto.y
    );
  });

  it('varianteDeEntrada_Decoracion_SoloSeDesvanece', () => {
    expect(varianteDeEntrada('decoracion').oculto).toEqual({
      opacity: 0,
      y: 0,
    });
  });

  it('varianteDeEntrada_MovimientoReducido_ConservaOpacidadSinDesplazamiento', () => {
    const v = varianteDeEntrada('lead', true);
    expect(v.oculto).toEqual({ opacity: 0, y: 0 });
    expect(v.visible.opacity).toBe(1);
  });

  it('varianteDeEntrada_PapelDesconocido_SeTrataComoApoyo', () => {
    expect(varianteDeEntrada('otro').oculto.y).toBe(8);
  });

  it('varianteDeEntrada_Visible_UsaEaseOut', () => {
    expect(varianteDeEntrada().visible.transition.ease).toBe(EASE_OUT);
  });
});

describe('contenedorDeEntrada', () => {
  it('contenedorDeEntrada_Normal_Escalona', () => {
    expect(
      contenedorDeEntrada().visible.transition.staggerChildren
    ).toBeGreaterThan(0);
  });

  it('contenedorDeEntrada_MovimientoReducido_TodoJunto', () => {
    expect(contenedorDeEntrada(true).visible.transition).toEqual({
      staggerChildren: 0,
    });
  });
});

describe('parseCifra', () => {
  it('parseCifra_ConSufijo_SeparaNumeroYSufijo', () => {
    expect(parseCifra('30+')).toEqual({
      prefijo: '',
      numero: 30,
      sufijo: '+',
      decimales: 0,
    });
    expect(parseCifra('100%')).toEqual({
      prefijo: '',
      numero: 100,
      sufijo: '%',
      decimales: 0,
    });
  });

  it('parseCifra_ConPrefijoYMiles_IgnoraSeparadores', () => {
    expect(parseCifra('₡1 500')).toMatchObject({ prefijo: '₡', numero: 1500 });
  });

  it('parseCifra_ConDecimales_LosConserva', () => {
    expect(parseCifra('4,5x')).toMatchObject({
      numero: 4.5,
      decimales: 1,
      sufijo: 'x',
    });
  });

  it('parseCifra_Numero_LoAcepta', () => {
    expect(parseCifra(28)).toMatchObject({ numero: 28 });
  });

  it('parseCifra_SinNumeroONulo_DevuelveNull', () => {
    expect(parseCifra('Ilimitado')).toBeNull();
    expect(parseCifra(null)).toBeNull();
    expect(parseCifra(undefined)).toBeNull();
  });
});

describe('formatearCifra', () => {
  const cifra = parseCifra('30+');

  it('formatearCifra_Final_DevuelveElTextoOriginal', () => {
    expect(formatearCifra(cifra, 1)).toBe('30+');
  });

  it('formatearCifra_Inicio_ArrancaEnCero', () => {
    expect(formatearCifra(cifra, 0)).toBe('0+');
  });

  it('formatearCifra_AMitad_RedondeaSinDecimales', () => {
    expect(formatearCifra(parseCifra('11'), 0.5)).toBe('6');
  });

  it('formatearCifra_ProgresoFueraDeRango_SeRecorta', () => {
    expect(formatearCifra(cifra, 3)).toBe('30+');
    expect(formatearCifra(cifra, -1)).toBe('0+');
    expect(formatearCifra(cifra, Number.NaN)).toBe('30+');
  });

  it('formatearCifra_SinCifra_DevuelveVacio', () => {
    expect(formatearCifra(null)).toBe('');
  });
});
