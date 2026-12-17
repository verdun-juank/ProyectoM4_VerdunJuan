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
    <>
      <div>
        <h2>Nueva tarea</h2>
        <p>Organizá tus actividades y mantené todo bajo control.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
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

        <div className="form-group">
          <label htmlFor="task-description">Descripción</label>
          <textarea
            id="task-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Agregá algunos detalles sobre tu tarea..."
            maxLength={1000}
          />
        </div>

        <button
          type="submit"
          className="button-primary"
          disabled={loading}
        >
          {loading ? 'Creando tarea...' : 'Agregar tarea'}
        </button>

        {error && (
          <p className="feedback-error" role="alert">
            {error}
          </p>
        )}
      </form>
    </>
  );
}