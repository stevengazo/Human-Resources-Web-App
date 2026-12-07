import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from './apiClient';
import answersApi from './answersApi';

vi.mock('./apiClient', () => ({
  default: { delete: vi.fn() },
}));

describe('answersApi.deleteAnswer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('hace DELETE de la respuesta indicada por id', async () => {
    apiClient.delete.mockResolvedValue({ status: 204 });

    await answersApi.deleteAnswer(5);

    expect(apiClient.delete).toHaveBeenCalledTimes(1);
    expect(apiClient.delete).toHaveBeenCalledWith('/answers/5');
  });

  it('devuelve la respuesta que entrega apiClient', async () => {
    const respuesta = { status: 204 };
    apiClient.delete.mockResolvedValue(respuesta);

    await expect(answersApi.deleteAnswer('abc')).resolves.toBe(respuesta);
    expect(apiClient.delete).toHaveBeenCalledWith('/answers/abc');
  });

  it('propaga el error de la API sin tragarlo', async () => {
    apiClient.delete.mockRejectedValue(new Error('404'));

    await expect(answersApi.deleteAnswer(9)).rejects.toThrow('404');
  });
});
