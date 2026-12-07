import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  anunciarCambioDeEmpresa,
  escucharCambioDeEmpresa,
  CANAL_EMPRESA,
  CLAVE_EMPRESA_ACTIVA,
} from './companyChannel';

/** Doble mínimo de BroadcastChannel: registra instancias y permite emitir mensajes. */
class FakeBroadcastChannel {
  static instancias = [];

  constructor(nombre) {
    this.nombre = nombre;
    this.oyentes = new Set();
    this.posteados = [];
    this.cerrado = false;
    FakeBroadcastChannel.instancias.push(this);
  }

  postMessage(data) {
    this.posteados.push(data);
  }

  addEventListener(tipo, fn) {
    if (tipo === 'message') this.oyentes.add(fn);
  }

  removeEventListener(tipo, fn) {
    if (tipo === 'message') this.oyentes.delete(fn);
  }

  close() {
    this.cerrado = true;
  }

  /** Simula que otra pestaña publicó `data` en este canal. */
  recibir(data) {
    this.oyentes.forEach((fn) => fn({ data }));
  }
}

const emitirStorage = (key, newValue) =>
  window.dispatchEvent(new StorageEvent('storage', { key, newValue }));

describe('companyChannel', () => {
  beforeEach(() => {
    FakeBroadcastChannel.instancias = [];
    vi.stubGlobal('BroadcastChannel', FakeBroadcastChannel);
    localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T10:00:00Z'));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  describe('anunciarCambioDeEmpresa', () => {
    it('publica en el canal rh-empresa con la empresa y la hora', () => {
      anunciarCambioDeEmpresa(7);

      const canal = FakeBroadcastChannel.instancias[0];
      expect(canal.nombre).toBe(CANAL_EMPRESA);
      expect(canal.posteados).toEqual([{ companyId: 7, at: Date.now() }]);
      expect(canal.cerrado).toBe(true);
    });

    it('también guarda el anuncio en localStorage como respaldo', () => {
      anunciarCambioDeEmpresa(7);

      expect(JSON.parse(localStorage.getItem(CLAVE_EMPRESA_ACTIVA))).toEqual({
        companyId: 7,
        at: Date.now(),
      });
    });

    it('sigue guardando en localStorage cuando no existe BroadcastChannel', () => {
      vi.stubGlobal('BroadcastChannel', undefined);

      expect(() => anunciarCambioDeEmpresa(3)).not.toThrow();
      expect(JSON.parse(localStorage.getItem(CLAVE_EMPRESA_ACTIVA)).companyId).toBe(3);
    });

    it('no lanza si localStorage falla', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      expect(() => anunciarCambioDeEmpresa(3)).not.toThrow();
    });
  });

  describe('escucharCambioDeEmpresa', () => {
    it('avisa cuando llega un anuncio por BroadcastChannel', () => {
      const callback = vi.fn();
      escucharCambioDeEmpresa(callback);

      FakeBroadcastChannel.instancias[0].recibir({ companyId: 9, at: 1 });

      expect(callback).toHaveBeenCalledWith(9);
    });

    it('avisa cuando otra pestaña cambia la clave de localStorage', () => {
      const callback = vi.fn();
      escucharCambioDeEmpresa(callback);

      emitirStorage(CLAVE_EMPRESA_ACTIVA, JSON.stringify({ companyId: 4, at: 2 }));

      expect(callback).toHaveBeenCalledWith(4);
    });

    it('ignora eventos storage de otras claves', () => {
      const callback = vi.fn();
      escucharCambioDeEmpresa(callback);

      emitirStorage('otra-clave', JSON.stringify({ companyId: 4, at: 2 }));

      expect(callback).not.toHaveBeenCalled();
    });

    it('ignora un valor de storage que no es JSON válido', () => {
      const callback = vi.fn();
      escucharCambioDeEmpresa(callback);

      emitirStorage(CLAVE_EMPRESA_ACTIVA, '{no-json');

      expect(callback).not.toHaveBeenCalled();
    });

    it('ignora el evento storage cuando la clave fue borrada (newValue nulo)', () => {
      const callback = vi.fn();
      escucharCambioDeEmpresa(callback);

      emitirStorage(CLAVE_EMPRESA_ACTIVA, null);

      expect(callback).not.toHaveBeenCalled();
    });

    it('entrega una sola vez un anuncio que llega por ambos caminos', () => {
      const callback = vi.fn();
      escucharCambioDeEmpresa(callback);
      const mensaje = { companyId: 5, at: 42 };

      FakeBroadcastChannel.instancias[0].recibir(mensaje);
      emitirStorage(CLAVE_EMPRESA_ACTIVA, JSON.stringify(mensaje));

      expect(callback).toHaveBeenCalledTimes(1);
      expect(callback).toHaveBeenCalledWith(5);
    });

    it('funciona solo con storage cuando no existe BroadcastChannel', () => {
      vi.stubGlobal('BroadcastChannel', undefined);
      const callback = vi.fn();
      escucharCambioDeEmpresa(callback);

      emitirStorage(CLAVE_EMPRESA_ACTIVA, JSON.stringify({ companyId: 6, at: 3 }));

      expect(callback).toHaveBeenCalledWith(6);
    });

    it('deja de avisar y cierra el canal al cancelar la suscripción', () => {
      const callback = vi.fn();
      const cancelar = escucharCambioDeEmpresa(callback);
      const canal = FakeBroadcastChannel.instancias[0];

      cancelar();
      canal.recibir({ companyId: 1, at: 5 });
      emitirStorage(CLAVE_EMPRESA_ACTIVA, JSON.stringify({ companyId: 2, at: 6 }));

      expect(callback).not.toHaveBeenCalled();
      expect(canal.cerrado).toBe(true);
    });
  });
});
