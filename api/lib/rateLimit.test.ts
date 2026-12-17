import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Timestamp } from 'firebase-admin/firestore';

const {
  mockRunTransaction,
  mockTransaction,
  mockCollection,
  mockDocument,
} = vi.hoisted(() => ({
  mockRunTransaction: vi.fn(),
  mockTransaction: {
    get: vi.fn(),
    set: vi.fn(),
    update: vi.fn(),
  },
  mockCollection: vi.fn(),
  mockDocument: vi.fn(),
}));

vi.mock('./firebaseAdmin', () => ({
  adminDb: {
    collection: mockCollection,
    runTransaction: mockRunTransaction,
  },
}));

import { checkRateLimit } from './rateLimit';

describe('checkRateLimit', () => {
  const userId = 'user-1';
  const currentTime = 1700000000000;

  beforeEach(() => {
    vi.clearAllMocks();
    mockCollection.mockReturnValue({
    doc: mockDocument,
    });

    mockDocument.mockReturnValue({
    path: 'emailRateLimits/user-1',
    });

    vi.spyOn(Date, 'now').mockReturnValue(currentTime);

    mockRunTransaction.mockImplementation(
      async (callback) => callback(mockTransaction)
    );

    mockTransaction.get.mockResolvedValue({
      exists: false,
    });
  });

  it('debería registrar la primera solicitud del usuario', async () => {
    const result = await checkRateLimit(userId);

    expect(result).toBe(true);

    expect(mockTransaction.set).toHaveBeenCalledWith(
      expect.objectContaining({
        path: expect.any(String),
      }),
      expect.objectContaining({
        count: 1,
        windowStartedAt: expect.any(Timestamp),
      })
    );
  });

  it('debería permitir solicitudes mientras el usuario esté dentro del límite', async () => {
    mockTransaction.get.mockResolvedValue({
      exists: true,
      data: () => ({
        count: 3,
        windowStartedAt: Timestamp.fromMillis(currentTime - 10000),
      }),
    });

    const result = await checkRateLimit(userId);

    expect(result).toBe(true);

    expect(mockTransaction.update).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        count: 4,
      })
    );
  });

  it('debería bloquear al usuario cuando alcanza cinco solicitudes', async () => {
    mockTransaction.get.mockResolvedValue({
      exists: true,
      data: () => ({
        count: 5,
        windowStartedAt: Timestamp.fromMillis(currentTime - 10000),
      }),
    });

    const result = await checkRateLimit(userId);

    expect(result).toBe(false);
    expect(mockTransaction.update).not.toHaveBeenCalled();
    expect(mockTransaction.set).not.toHaveBeenCalled();
  });

  it('debería reiniciar el contador después de un minuto', async () => {
    mockTransaction.get.mockResolvedValue({
      exists: true,
      data: () => ({
        count: 5,
        windowStartedAt: Timestamp.fromMillis(currentTime - 60000),
      }),
    });

    const result = await checkRateLimit(userId);

    expect(result).toBe(true);

    expect(mockTransaction.set).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        count: 1,
        windowStartedAt: expect.any(Timestamp),
      })
    );
  });
});