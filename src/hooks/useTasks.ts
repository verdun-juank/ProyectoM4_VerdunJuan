
import { useCallback, useEffect, useState } from 'react';

import { useAuth } from './useAuth';

import {
  createTask,
  getTasks,
  updateTask,
  toggleTaskCompleted,
  deleteTask,
} from '../features/tasks/taskService';

import type {
  Task,
  CreateTaskData,
  UpdateTaskData,
} from '../types/task';

export function useTasks() {
  const { user } = useAuth();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTasks = useCallback(async () => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }

    try {
      setError('');
      setLoading(true);

      const userTasks = await getTasks(user.uid);

      setTasks(userTasks);
    } catch {
      setError('No se pudieron cargar las tareas.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  async function addTask(data: CreateTaskData): Promise<void> {
    if (!user) return;

    await createTask(user.uid, data);
    await loadTasks();
  }

  async function editTask(
    taskId: string,
    data: UpdateTaskData
  ): Promise<void> {
    if (!user) return;

    await updateTask(user.uid, taskId, data);
    await loadTasks();
  }

  async function completeTask(
    taskId: string,
    completed: boolean
  ): Promise<void> {
    if (!user) return;

    await toggleTaskCompleted(user.uid, taskId, completed);
    await loadTasks();
  }

  async function removeTask(taskId: string): Promise<void> {
    if (!user) return;

    await deleteTask(user.uid, taskId);
    await loadTasks();
  }

  return {
    tasks,
    loading,
    error,
    addTask,
    editTask,
    completeTask,
    removeTask,
    refreshTasks: loadTasks,
  };
}
