import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const {
  mockVerifyIdToken,
  mockSesSend,
  mockCheckRateLimit,
} = vi.hoisted(() => ({
  mockVerifyIdToken: vi.fn(),
  mockSesSend: vi.fn(),
  mockCheckRateLimit: vi.fn(),
}));


vi.stubEnv('SES_FROM_EMAIL', 'test@example.com');
vi.stubEnv('AWS_REGION', 'us-east-2');


vi.mock('./lib/firebaseAdmin', () => ({
  adminAuth: {
    verifyIdToken: mockVerifyIdToken,
  },
}));

vi.mock('./lib/rateLimit', () => ({
  checkRateLimit: mockCheckRateLimit,
}));

vi.mock('@aws-sdk/client-ses', () => ({
  SESClient: class {
    send = mockSesSend;
  },
  SendEmailCommand: class {
    constructor(public input: unknown) {}
  },
}));

import handler from './send-email';

function createResponse() {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };

  return res as unknown as VercelResponse & typeof res;
}

function createRequest(authorization?: string) {
  return {
    method: 'POST',
    headers: authorization ? { authorization } : {},
    body: {
      subject: 'Prueba',
      message: 'Mensaje de prueba',
    },
  } as unknown as VercelRequest;
}

describe('send-email', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockVerifyIdToken.mockResolvedValue({
      uid: 'user-1',
    });

    mockCheckRateLimit.mockResolvedValue(true);

    mockSesSend.mockResolvedValue({});
  });

  it('debería rechazar una petición sin token', async () => {
    const req = createRequest();
    const res = createResponse();

    await handler(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'No estás autenticado.',
    });

    expect(mockVerifyIdToken).not.toHaveBeenCalled();
    expect(mockSesSend).not.toHaveBeenCalled();
  });

  it('debería rechazar un token inválido', async () => {
    mockVerifyIdToken.mockRejectedValue(
      new Error('Token inválido')
    );

    const req = createRequest('Bearer token-invalido');
    const res = createResponse();

    await handler(req, res);

    expect(mockVerifyIdToken).toHaveBeenCalledWith(
      'token-invalido'
    );

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Tu sesión no es válida. Iniciá sesión nuevamente.',
    });

    expect(mockSesSend).not.toHaveBeenCalled();
  });

  it('debería permitir el envío cuando el usuario está dentro del límite', async () => {
    const req = createRequest('Bearer token-valido');
    const res = createResponse();

    await handler(req, res);

    expect(mockCheckRateLimit).toHaveBeenCalledWith('user-1');
    expect(mockSesSend).toHaveBeenCalledTimes(1);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Correo enviado correctamente.',
    });
  });

  it('debería rechazar solicitudes cuando el usuario supera el límite', async () => {
    mockCheckRateLimit.mockResolvedValue(false);

    const req = createRequest('Bearer token-valido');
    const res = createResponse();

    await handler(req, res);

    expect(mockCheckRateLimit).toHaveBeenCalledWith('user-1');

    expect(res.status).toHaveBeenCalledWith(429);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Alcanzaste el límite de 5 solicitudes por minuto. Intentá nuevamente más tarde.',
    });

    expect(mockSesSend).not.toHaveBeenCalled();
  });

  it('debería rechazar la solicitud si falla la comprobación del límite', async () => {
    mockCheckRateLimit.mockRejectedValue(
      new Error('Error de Firestore')
    );

    const req = createRequest('Bearer token-valido');
    const res = createResponse();

    await handler(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'No se pudo verificar el límite de solicitudes.',
    });

    expect(mockSesSend).not.toHaveBeenCalled();
  });
});