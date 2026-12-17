import { useState, type FormEvent } from 'react';

import type { Task } from '../../types/task';

interface TaskItemProps {
  task: Task;
  onToggle: (taskId: string, completed: boolean) => Promise<void>;
  onEdit: (
    taskId: string,
    data: { title: string; description: string }
  ) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
}

export function TaskItem({
  task,
  onToggle,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      setError('El título es obligatorio.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      await onEdit(task.id, {
        title: title.trim(),
        description: description.trim(),
      });

      setEditing(false);
    } catch {
      setError('No se pudo actualizar la tarea.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      '¿Estás seguro de que querés eliminar esta tarea?'
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      setError('');

      await onDelete(task.id);
    } catch {
      setError('No se pudo eliminar la tarea.');
    } finally {
      setLoading(false);
    }
  }

  function cancelEdit() {
    setTitle(task.title);
    setDescription(task.description);
    setError('');
    setEditing(false);
  }

  return (
    <li className={`task-item ${task.completed ? 'task-completed' : ''}`}>
      {editing ? (
        <form onSubmit={handleEdit}>
          <div className="form-group">
            <label htmlFor={`title-${task.id}`}>Título</label>
            <input
              id={`title-${task.id}`}
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={100}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor={`description-${task.id}`}>
              Descripción
            </label>
            <textarea
              id={`description-${task.id}`}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={1000}
            />
          </div>

          <div className="task-actions">
            <button type="submit" disabled={loading}>
              {loading ? 'Guardando...' : 'Guardar cambios'}
            </button>

            <button
              type="button"
              className="button-danger"
              onClick={cancelEdit}
              disabled={loading}
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <>
          <label className="task-status">
            <input
              type="checkbox"
              checked={task.completed}
              onChange={(event) =>
                onToggle(task.id, event.target.checked)
              }
            />

            {task.completed ? 'Completada' : 'Pendiente'}
          </label>

          <h3>{task.title}</h3>

          {task.description && <p>{task.description}</p>}

          <div className="task-actions">
            <button
              type="button"
              onClick={() => setEditing(true)}
              disabled={loading}
            >
              Editar
            </button>

            <button
              type="button"
              className="button-danger"
              onClick={handleDelete}
              disabled={loading}
            >
              {loading ? 'Procesando...' : 'Eliminar'}
            </button>
          </div>
        </>
      )}

      {error && <p className="feedback-error" role="alert">{error}</p>}
    </li>
  );
}


