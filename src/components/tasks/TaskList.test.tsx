import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import { TaskList } from './TaskList';
import type { Task } from '../../types/task';

const mockTasks = [
  {
    id: 'task-1',
    userId: 'user-1',
    title: 'Estudiar React',
    description: 'Repasar componentes',
    completed: false,
    createdAt: { seconds: 1700000000, nanoseconds: 0 },
    updatedAt: { seconds: 1700000000, nanoseconds: 0 },
  },
  {
    id: 'task-2',
    userId: 'user-1',
    title: 'Practicar TypeScript',
    description: 'Repasar interfaces',
    completed: true,
    createdAt: { seconds: 1700000000, nanoseconds: 0 },
    updatedAt: { seconds: 1700000000, nanoseconds: 0 },
  },
] as Task[];

describe('TaskList', () => {
  it('debería mostrar todas las tareas recibidas', () => {
    render(
      <TaskList
        tasks={mockTasks}
        onToggle={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText('Mis tareas')).toBeInTheDocument();
    expect(screen.getByText('Estudiar React')).toBeInTheDocument();
    expect(screen.getByText('Practicar TypeScript')).toBeInTheDocument();
  });

  it('debería mostrar un mensaje cuando no hay tareas', () => {
    render(
      <TaskList
        tasks={[]}
        onToggle={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(
      screen.getByText('No tenés tareas todavía. ¡Agregá una!')
    ).toBeInTheDocument();
  });
});