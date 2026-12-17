import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

import { TaskForm } from './TaskForm';

describe('TaskForm', () => {
  it('debería mostrar los campos del formulario', () => {
    const onAddTask = vi.fn().mockResolvedValue(undefined);

    render(<TaskForm onAddTask={onAddTask} />);

    expect(screen.getByLabelText('Título')).toBeInTheDocument();
    expect(screen.getByLabelText('Descripción')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Agregar tarea' })
    ).toBeInTheDocument();
  });

  it('no debería crear una tarea sin título', async () => {
    const onAddTask = vi.fn().mockResolvedValue(undefined);

    render(<TaskForm onAddTask={onAddTask} />);

    fireEvent.click(screen.getByRole('button', { name: 'Agregar tarea' }));

    expect(onAddTask).not.toHaveBeenCalled();
  });

  it('debería crear una tarea correctamente', async () => {
    const onAddTask = vi.fn().mockResolvedValue(undefined);

    render(<TaskForm onAddTask={onAddTask} />);

    fireEvent.change(screen.getByLabelText('Título'), {
      target: { value: 'Estudiar React' },
    });

    fireEvent.change(screen.getByLabelText('Descripción'), {
      target: { value: 'Repasar componentes y hooks' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Agregar tarea' }));

    await waitFor(() => {
      expect(onAddTask).toHaveBeenCalledWith({
        title: 'Estudiar React',
        description: 'Repasar componentes y hooks',
      });
    });
  });

  it('debería limpiar los campos después de crear una tarea', async () => {
    const onAddTask = vi.fn().mockResolvedValue(undefined);

    render(<TaskForm onAddTask={onAddTask} />);

    const titleInput = screen.getByLabelText('Título');
    const descriptionInput = screen.getByLabelText('Descripción');

    fireEvent.change(titleInput, {
      target: { value: 'Terminar proyecto' },
    });

    fireEvent.change(descriptionInput, {
      target: { value: 'Completar las pruebas' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Agregar tarea' }));

    await waitFor(() => {
      expect(titleInput).toHaveValue('');
      expect(descriptionInput).toHaveValue('');
    });
  });
  it('debería mostrar un error cuando falla la creación de una tarea', async () => {
    const onAddTask = vi
      .fn()
      .mockRejectedValue(new Error('Error de Firebase'));

    render(<TaskForm onAddTask={onAddTask} />);

    fireEvent.change(screen.getByLabelText('Título'), {
      target: { value: 'Estudiar React' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Agregar tarea' }));

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'No se pudo crear la tarea. Inténtalo nuevamente.'
    );
  });
});