import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { ProtectedRoute } from './routes/ProtectedRoute';

const Login = lazy(() =>
  import('./pages/Login').then((module) => ({
    default: module.Login,
  }))
);

const Register = lazy(() =>
  import('./pages/Register').then((module) => ({
    default: module.Register,
  }))
);

const Tasks = lazy(() =>
  import('./pages/Tasks').then((module) => ({
    default: module.Tasks,
  }))
);

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<p>Cargando página...</p>}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/tasks" element={<Tasks />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;