import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { loginUser } from '../../features/auth/authService';

export function LoginForm() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setLoading(true);
      setError('');

      await loginUser(email, password);

      navigate('/tasks', { replace: true });
    } catch (error) {
      const errorCode = (error as { code?: string }).code;

      if (errorCode === 'auth/invalid-credential') {
        setError('El correo o la contraseña son incorrectos.');
      } else if (errorCode === 'auth/invalid-email') {
        setError('Ingresá un correo electrónico válido.');
      } else if (errorCode === 'auth/too-many-requests') {
        setError('Demasiados intentos. Intentá más tarde.');
      } else {
        setError('No se pudo iniciar sesión. Intentá nuevamente.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-container">
      <h1>Bienvenido</h1>
      <p>Iniciá sesión para administrar tus tareas.</p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="login-email">Correo electrónico</label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="tu@email.com"
            autoComplete="email"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="login-password">Contraseña</label>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Ingresá tu contraseña"
            autoComplete="current-password"
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Ingresando...' : 'Iniciar sesión'}
        </button>

        {error && (
          <p className="feedback-error" role="alert">
            {error}
          </p>
        )}
      </form>

      <Link to="/register" className="auth-link">
        ¿No tenés una cuenta? Registrate
      </Link>
    </section>
  );
}