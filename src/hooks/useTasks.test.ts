import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';

import { useTasks } from './useTasks';

const {
  mockUseAuth,
  mockCreateTask,
  mockSubscribeToTasks,
  mockUpdateTask,
  mockToggleTaskCompleted,
  mockDeleteTask,
} = vi.hoisted(() => ({
  mockUseAuth: vi.fn(),
  mockCreateTask: vi.fn(),
  mockSubscribeToTasks: vi.fn(),
  mockUpdateTask: vi.fn(),
  mockToggleTaskCompleted: vi.fn(),
  mockDeleteTask: vi.fn(),
}));

vi.mock('./useAuth', () => ({
  useAuth: mockUseAuth,
}));

vi.mock('../features/tasks/taskService', () => ({
  createTask: mockCreateTask,
  subscribeToTasks: mockSubscribeToTasks,
  updateTask: mockUpdateTask,
  toggleTaskCompleted: mockToggleTaskCompleted,
  deleteTask: mockDeleteTask,
}));

const mockUser = {
  uid: 'user-1',
  email: 'test@example.com',
};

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
];

describe('useTasks', () => {
  let notifyTasks: (tasks: typeof mockTasks) => void;
  let notifyError: (error: Error) => void;
  let unsubscribe: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();

    notifyTasks = vi.fn();
    notifyError = vi.fn();
    unsubscribe = vi.fn();

    mockUseAuth.mockReturnValue({ user: mockUser });

    mockSubscribeToTasks.mockImplementation(
      (
        _userId: string,
        onTasksChange: typeof notifyTasks,
        onError: typeof notifyError
      ) => {
        notifyTasks = onTasksChange;
        notifyError = onError;

        return unsubscribe;
      }
    );
  });

  it('debería suscribirse a las tareas del usuario', () => {
    renderHook(() => useTasks());

    expect(mockSubscribeToTasks).toHaveBeenCalledWith(
      'user-1',
      expect.any(Function),
      expect.any(Function)
    );
  });

  it('debería actualizar las tareas cuando Firestore notifica cambios', async () => {
    const { result } = renderHook(() => useTasks());

    act(() => {
      notifyTasks(mockTasks);
    });

    await waitFor(() => {
      expect(result.current.tasks).toEqual(mockTasks);
      expect(result.current.loading).toBe(false);
    });
  });

  it('debería mostrar un error cuando falla la suscripción', async () => {
    const { result } = renderHook(() => useTasks());

    act(() => {
      notifyError(new Error('Error de Firestore'));
    });

    await waitFor(() => {
      expect(result.current.error).toBe(
        'No se pudieron cargar las tareas.'
      );
      expect(result.current.loading).toBe(false);
    });
  });

  it('debería cancelar la suscripción al desmontar el hook', () => {
    const { unmount } = renderHook(() => useTasks());

    unmount();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
});