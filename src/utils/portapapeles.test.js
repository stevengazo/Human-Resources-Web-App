import { describe, it, expect, vi, afterEach } from 'vitest';
import { copiarAlPortapapeles } from './portapapeles';

const conClipboard = (clipboard) => {
  Object.defineProperty(globalThis.navigator, 'clipboard', {
    value: clipboard,
    configurable: true,
  });
};

describe('copiarAlPortapapeles', () => {
  afterEach(() => {
    conClipboard(undefined);
    vi.restoreAllMocks();
  });

  it('devuelve true y copia el texto cuando el navegador confirma', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    conClipboard({ writeText });

    await expect(copiarAlPortapapeles('https://x.test/invite/abc')).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('https://x.test/invite/abc');
  });

  it('devuelve false si el permiso se niega', async () => {
    conClipboard({ writeText: vi.fn().mockRejectedValue(new Error('NotAllowedError')) });

    await expect(copiarAlPortapapeles('texto')).resolves.toBe(false);
  });

  it('devuelve false si el navegador no tiene API de portapapeles', async () => {
    conClipboard(undefined);

    await expect(copiarAlPortapapeles('texto')).resolves.toBe(false);
  });

  it('devuelve false si writeText no es una función', async () => {
    conClipboard({});

    await expect(copiarAlPortapapeles('texto')).resolves.toBe(false);
  });
});
