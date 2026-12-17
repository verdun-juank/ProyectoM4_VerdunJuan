import { useEffect, useState } from 'react';

import { useAuth } from './useAuth';

import {
  createTask,
  subscribeToTasks,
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

  useEffect(() => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      setError('');
      return;
    }

    setLoading(true);
    setError('');

    const unsubscribe = subscribeToTasks(
      user.uid,
      (userTasks) => {
        setTasks(userTasks);
        setLoading(false);
      },
      () => {
        setError('No se pudieron cargar las tareas.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  async function addTask(data: CreateTaskData): Promise<void> {
    if (!user) return;

    await createTask(user.uid, data);
  }

  async function editTask(
    taskId: string,
    data: UpdateTaskData
  ): Promise<void> {
    if (!user) return;

    await updateTask(user.uid, taskId, data);
  }

  async function completeTask(
    taskId: string,
    completed: boolean
  ): Promise<void> {
    if (!user) return;

    await toggleTaskCompleted(user.uid, taskId, completed);
  }

  async function removeTask(taskId: string): Promise<void> {
    if (!user) return;

    await deleteTask(user.uid, taskId);
  }

  return {
    tasks,
    loading,
    error,
    addTask,
    editTask,
    completeTask,
    removeTask,
  };
}