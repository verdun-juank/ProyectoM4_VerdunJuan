import type { Task } from '../../types/task';
import { TaskItem } from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  onToggle: (taskId: string, completed: boolean) => Promise<void>;
  onEdit: (
    taskId: string,
    data: { title: string; description: string }
  ) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
}

export function TaskList({
  tasks,
  onToggle,
  onEdit,
  onDelete,
}: TaskListProps) {
  if (tasks.length === 0) {
    return <p>No tenés tareas todavía. ¡Agregá una!</p>;
  }

  return (
    <section>
      <h2>Mis tareas</h2>

      <ul className="task-list">
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </section>
  );
}