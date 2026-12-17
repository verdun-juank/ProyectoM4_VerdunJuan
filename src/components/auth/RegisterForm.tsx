import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { registerUser } from '../../features/auth/authService';

export function RegisterForm() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      await registerUser(email, password);

      navigate('/tasks', { replace: true });
    } catch (error) {
      const errorCode = (error as { code?: string }).code;

      if (errorCode === 'auth/email-already-in-use') {
        setError('Este correo electrónico ya está registrado.');
      } else if (errorCode === 'auth/invalid-email') {
        setError('Ingresá un correo electrónico válido.');
      } else if (errorCode === 'auth/weak-password') {
        setError('La contraseña es demasiado débil.');
      } else {
        setError('No se pudo crear la cuenta. Intentá nuevamente.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-container">
      <h1>Crear cuenta</h1>
      <p>Registrate para comenzar a organizar tus tareas.</p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="register-email">Correo electrónico</label>
          <input
            id="register-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="tu@email.com"
            autoComplete="email"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="register-password">Contraseña</label>
          <input
            id="register-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Mínimo 6 caracteres"
            autoComplete="new-password"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="register-confirm-password">
            Confirmar contraseña
          </label>
          <input
            id="register-confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Repetí tu contraseña"
            autoComplete="new-password"
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Creando cuenta...' : 'Registrarme'}
        </button>

        {error && (
          <p className="feedback-error" role="alert">
            {error}
          </p>
        )}
      </form>

      <Link to="/login" className="auth-link">
        ¿Ya tenés una cuenta? Iniciá sesión
      </Link>
    </section>
  );
}