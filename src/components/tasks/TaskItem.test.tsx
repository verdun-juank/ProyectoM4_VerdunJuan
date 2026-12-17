import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

import { TaskItem } from './TaskItem';
import type { Task } from '../../types/task';

const mockTask = {
  id: 'task-1',
  userId: 'user-1',
  title: 'Estudiar TypeScript',
  description: 'Repasar interfaces y tipos',
  completed: false,
  createdAt: { seconds: 1700000000, nanoseconds: 0 },
  updatedAt: { seconds: 1700000000, nanoseconds: 0 },
} as Task;

describe('TaskItem', () => {
  it('debería mostrar los datos de la tarea', () => {
    render(
      <TaskItem
        task={mockTask}
        onToggle={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText('Estudiar TypeScript')).toBeInTheDocument();
    expect(
      screen.getByText('Repasar interfaces y tipos')
    ).toBeInTheDocument();
    expect(screen.getByText('Pendiente')).toBeInTheDocument();
  });

  it('debería permitir marcar una tarea como completada', () => {
    const onToggle = vi.fn().mockResolvedValue(undefined);

    render(
      <TaskItem
        task={mockTask}
        onToggle={onToggle}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('checkbox'));

    expect(onToggle).toHaveBeenCalledWith('task-1', true);
  });

  it('debería permitir entrar al modo de edición', () => {
    render(
      <TaskItem
        task={mockTask}
        onToggle={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Editar' }));

    expect(screen.getByLabelText('Título')).toHaveValue(
      'Estudiar TypeScript'
    );
    expect(screen.getByLabelText('Descripción')).toHaveValue(
      'Repasar interfaces y tipos'
    );
    expect(
      screen.getByRole('button', { name: 'Guardar cambios' })
    ).toBeInTheDocument();
  });

  it('debería permitir eliminar una tarea', async () => {
    const onDelete = vi.fn().mockResolvedValue(undefined);

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(
      <TaskItem
        task={mockTask}
        onToggle={vi.fn()}
        onEdit={vi.fn()}
        onDelete={onDelete}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));

    await waitFor(() => {
      expect(onDelete).toHaveBeenCalledWith('task-1');
    });

    vi.restoreAllMocks();
  });

  it('debería mostrar un error cuando falla la edición de una tarea', async () => {
    const onEdit = vi
      .fn()
      .mockRejectedValue(new Error('Error de Firebase'));

    render(
      <TaskItem
        task={mockTask}
        onToggle={vi.fn()}
        onEdit={onEdit}
        onDelete={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Editar' }));

    fireEvent.click(
      screen.getByRole('button', { name: 'Guardar cambios' })
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo actualizar la tarea.'
    );
  });

  it('debería mostrar un error cuando falla la eliminación de una tarea', async () => {
    const onDelete = vi
      .fn()
      .mockRejectedValue(new Error('Error de Firebase'));

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(
      <TaskItem
        task={mockTask}
        onToggle={vi.fn()}
        onEdit={vi.fn()}
        onDelete={onDelete}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo eliminar la tarea.'
    );

    vi.restoreAllMocks();
  });
});