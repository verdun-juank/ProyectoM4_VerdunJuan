import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { logoutUser } from '../../features/auth/authService';

export function LogoutButton() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogout() {
    try {
      setLoading(true);
      setError('');

      await logoutUser();
      navigate('/login', { replace: true });
    } catch {
      setError('No se pudo cerrar la sesión. Inténtalo nuevamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button onClick={handleLogout} disabled={loading}>
        {loading ? 'Cerrando sesión...' : 'Cerrar sesión'}
      </button>

      {error && <p role="alert">{error}</p>}
    </div>
  );
}
