
import { useState, type FormEvent } from 'react';

import type { CreateTaskData } from '../../types/task';

interface TaskFormProps {
  onAddTask: (data: CreateTaskData) => Promise<void>;
}

export function TaskForm({ onAddTask }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      setError('El título es obligatorio.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      await onAddTask({
        title: title.trim(),
        description: description.trim(),
      });

      setTitle('');
      setDescription('');
    } catch {
      setError('No se pudo crear la tarea. Inténtalo nuevamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Nueva tarea</h2>

      <div>
        <label htmlFor="task-title">Título</label>
        <input
          id="task-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Ej: Terminar proyecto"
          maxLength={100}
          required
        />
      </div>

      <div>
        <label htmlFor="task-description">Descripción</label>
        <textarea
          id="task-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Detalles de la tarea..."
          maxLength={1000}
        />
      </div>

      <button type="submit" disabled={loading}>
        {loading ? 'Creando...' : 'Agregar tarea'}
      </button>

      {error && <p role="alert">{error}</p>}
    </form>
  );
}
