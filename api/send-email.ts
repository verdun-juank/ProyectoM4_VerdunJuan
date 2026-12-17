import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import type { VercelRequest, VercelResponse } from '@vercel/node';

import { adminAuth } from './lib/firebaseAdmin';
import { checkRateLimit } from './lib/rateLimit';

const sesClient = new SESClient({
  region: process.env.AWS_REGION,
});

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Método no permitido.',
    });
  }

  const authorization = req.headers.authorization;

  if (typeof authorization !== 'string') {
    return res.status(401).json({
      error: 'No estás autenticado.',
    });
  }

  const [scheme, token] = authorization.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({
      error: 'Token de autenticación inválido.',
    });
  }

  let userId: string;

  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    userId = decodedToken.uid;
  } catch {
    return res.status(401).json({
      error: 'Tu sesión no es válida. Iniciá sesión nuevamente.',
    });
  }

  const { subject, message } = req.body ?? {};

  if (
    typeof subject !== 'string' ||
    typeof message !== 'string' ||
    !subject.trim() ||
    !message.trim()
  ) {
    return res.status(400).json({
      error: 'El asunto y el mensaje son obligatorios.',
    });
  }

  if (subject.length > 150 || message.length > 5000) {
    return res.status(400).json({
      error: 'El asunto o el mensaje superan el límite permitido.',
    });
  }

  const senderEmail = process.env.SES_FROM_EMAIL;

  if (!senderEmail || !process.env.AWS_REGION) {
    return res.status(500).json({
      error: 'Falta configurar la información de AWS.',
    });
  }

  try {
    const allowed = await checkRateLimit(userId);

    if (!allowed) {
      return res.status(429).json({
        error: 'Alcanzaste el límite de 5 solicitudes por minuto. Intentá nuevamente más tarde.',
      });
    }
  } catch (error) {
    console.error('Error al comprobar el límite de solicitudes:', error);

    return res.status(500).json({
      error: 'No se pudo verificar el límite de solicitudes.',
    });
  }

  try {
    const command = new SendEmailCommand({
      Source: senderEmail,
      Destination: {
        ToAddresses: [senderEmail],
      },
      Message: {
        Subject: {
          Data: subject.trim(),
          Charset: 'UTF-8',
        },
        Body: {
          Text: {
            Data: message.trim(),
            Charset: 'UTF-8',
          },
        },
      },
    });

    await sesClient.send(command);

    return res.status(200).json({
      message: 'Correo enviado correctamente.',
    });
  } catch (error) {
    console.error('Error al enviar correo con SES:', error);

    return res.status(500).json({
      error: 'No se pudo enviar el correo.',
    });
  }
}