import { LogoutButton } from '../components/auth/LogoutButton';
import { TaskForm } from '../components/tasks/TaskForm';
import { TaskList } from '../components/tasks/TaskList';

import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';

export function Tasks() {
  const { user } = useAuth();

  const {
    tasks,
    loading,
    error,
    addTask,
    completeTask,
    editTask,
    removeTask,
  } = useTasks();

  return (
    <main>
      <h1>Mis tareas</h1>

      <p>Bienvenido: {user?.email}</p>

      <LogoutButton />

      <TaskForm onAddTask={addTask} />

      {loading ? (
        <p>Cargando tareas...</p>
      ) : (
        <TaskList
          tasks={tasks}
          onToggle={completeTask}
          onEdit={editTask}
          onDelete={removeTask}
        />
      )}

      {error && <p role="alert">{error}</p>}
    </main>
  );
}