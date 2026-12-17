import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  type Timestamp,
} from 'firebase/firestore';

import { db } from '../../services/firebase';

import type {
  Task,
  CreateTaskData,
  UpdateTaskData,
} from '../../types/task';

const tasksCollection = (userId: string) =>
  collection(db, 'users', userId, 'tasks');

export async function createTask(
  userId: string,
  data: CreateTaskData
): Promise<string> {
  const taskData = {
    ...data,
    completed: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const document = await addDoc(tasksCollection(userId), taskData);

  return document.id;
}

export async function getTasks(userId: string): Promise<Task[]> {
  const tasksQuery = query(
    tasksCollection(userId),
    orderBy('createdAt', 'desc')
  );

  const snapshot = await getDocs(tasksQuery);

  return snapshot.docs.map((document) => {
    const data = document.data();

    return {
      id: document.id,
      userId,
      title: data.title as string,
      description: data.description as string,
      completed: data.completed as boolean,
      createdAt: data.createdAt as Timestamp,
      updatedAt: data.updatedAt as Timestamp,
    };
  });
}

export function subscribeToTasks(
  userId: string,
  onTasksChange: (tasks: Task[]) => void,
  onError: (error: Error) => void
): () => void {
  const tasksQuery = query(
    tasksCollection(userId),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(
    tasksQuery,
    (snapshot) => {
      const userTasks = snapshot.docs.map((document) => {
        const data = document.data();

        return {
          id: document.id,
          userId,
          title: data.title as string,
          description: data.description as string,
          completed: data.completed as boolean,
          createdAt: data.createdAt as Timestamp,
          updatedAt: data.updatedAt as Timestamp,
        };
      });

      onTasksChange(userTasks);
    },
    onError
  );
}

export async function updateTask(
  userId: string,
  taskId: string,
  data: UpdateTaskData
): Promise<void> {
  const taskReference = doc(db, 'users', userId, 'tasks', taskId);

  await updateDoc(taskReference, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function toggleTaskCompleted(
  userId: string,
  taskId: string,
  completed: boolean
): Promise<void> {
  const taskReference = doc(db, 'users', userId, 'tasks', taskId);

  await updateDoc(taskReference, {
    completed,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteTask(
  userId: string,
  taskId: string
): Promise<void> {
  const taskReference = doc(db, 'users', userId, 'tasks', taskId);

  await deleteDoc(taskReference);
}