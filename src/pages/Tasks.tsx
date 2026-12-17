import { LogoutButton } from '../components/auth/LogoutButton';
import { TaskForm } from '../components/tasks/TaskForm';
import { TaskList } from '../components/tasks/TaskList';
import { EmailTestForm } from '../components/tasks/EmailTestForm';

import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';

import '../App.css';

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
    <main className="page-container">
      <header className="page-header">
        <div>
          <h1>Mis tareas</h1>
          <p>Bienvenido, {user?.email}</p>
        </div>

        <LogoutButton />
      </header>

      <section className="card">
        <TaskForm onAddTask={addTask} />
      </section>

      <section className="card">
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

        {error && <p className="feedback-error">{error}</p>}
      </section>

      <section className="card">
        <EmailTestForm />
      </section>
    </main>
  );
}