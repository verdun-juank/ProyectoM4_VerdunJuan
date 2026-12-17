import { useState, type FormEvent } from 'react';

import { useAuth } from '../../hooks/useAuth';

export function EmailTestForm() {
  const { user } = useAuth();

  const [subject, setSubject] = useState('Prueba de Task Manager');
  const [message, setMessage] = useState(
    '¡Hola! Este es un correo de prueba enviado desde Task Manager utilizando AWS SES.'
  );

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setLoading(true);
      setFeedback('');

      if (!user) {
        throw new Error('Debés iniciar sesión para enviar un correo.');
      }

      const token = await user.getIdToken();

      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ subject, message }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo enviar el correo.');
      }

      setFeedback(data.message);
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : 'Ocurrió un error inesperado.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <h2>Enviar correo de prueba</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email-subject">Asunto</label>
          <input
            id="email-subject"
            type="text"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            maxLength={150}
            required
          />
        </div>

        <div>
          <label htmlFor="email-message">Mensaje</label>
          <textarea
            id="email-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={5000}
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Enviando...' : 'Enviar correo de prueba'}
        </button>
      </form>

      {feedback && <p role="status">{feedback}</p>}
    </section>
  );
}