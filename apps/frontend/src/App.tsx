import type { FormEvent } from 'react';
import { useCallback, useEffect, useState } from 'react';
import type { Task, TaskPriority, TaskStatus } from '@taskflow/shared';
import { fetchApiHealth, formatApiStatus } from './services/healthService';
import { createTask, deleteTask, fetchTasks, updateTask } from './services/tasksService';

const taskStatuses: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];
const taskPriorities: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH'];

interface TaskFormState {
  title: string;
  author: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
}

const emptyForm: TaskFormState = {
  title: '',
  author: '',
  description: '',
  status: 'TODO',
  priority: 'MEDIUM'
};

function getNextStatus(status: TaskStatus): TaskStatus {
  if (status === 'TODO') {
    return 'IN_PROGRESS';
  }

  if (status === 'IN_PROGRESS') {
    return 'DONE';
  }

  return 'TODO';
}

function getStatusActionLabel(status: TaskStatus): string {
  if (status === 'TODO') {
    return 'Iniciar';
  }

  if (status === 'IN_PROGRESS') {
    return 'Concluir';
  }

  return 'Reabrir';
}

export default function App() {
  const [apiStatus, setApiStatus] = useState('verificando...');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [form, setForm] = useState<TaskFormState>(emptyForm);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [isLoadingTasks, setIsLoadingTasks] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionTaskId, setActionTaskId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadTasks = useCallback(async () => {
    setIsLoadingTasks(true);
    setErrorMessage(null);

    try {
      setTasks(await fetchTasks(searchTerm));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Erro ao carregar tarefas');
    } finally {
      setIsLoadingTasks(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    const controller = new AbortController();

    fetchApiHealth(controller.signal)
      .then((health) => setApiStatus(formatApiStatus(health.status)))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }

        setApiStatus('indisponivel');
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  function resetForm() {
    setForm(emptyForm);
    setEditingTaskId(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      if (editingTaskId) {
        await updateTask(editingTaskId, form);
      } else {
        await createTask(form);
      }

      resetForm();
      await loadTasks();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Erro ao salvar tarefa');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleEdit(task: Task) {
    setEditingTaskId(task.id);
    setForm({
      title: task.title,
      author: task.author,
      description: task.description,
      status: task.status,
      priority: task.priority
    });
  }

  async function handleStatusChange(task: Task) {
    setActionTaskId(task.id);
    setErrorMessage(null);

    try {
      await updateTask(task.id, { status: getNextStatus(task.status) });
      await loadTasks();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Erro ao atualizar status');
    } finally {
      setActionTaskId(null);
    }
  }

  async function handleDelete(task: Task) {
    const confirmed = window.confirm(`Excluir "${task.title}"?`);

    if (!confirmed) {
      return;
    }

    setActionTaskId(task.id);
    setErrorMessage(null);

    try {
      await deleteTask(task.id);

      await loadTasks();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Erro ao excluir tarefa');
    } finally {
      setActionTaskId(null);
    }
  }

  return (
    <main className="app-shell">
      <section className="page-header">
        <h1>TaskFlow IA</h1>
        <p>API: {apiStatus}</p>
      </section>

      <section className="task-panel" aria-labelledby="task-form-title">
        <div className="section-heading">
          <h2 id="task-form-title">{editingTaskId ? 'Editar tarefa' : 'Nova tarefa'}</h2>
          {editingTaskId ? (
            <button className="secondary-button" type="button" onClick={resetForm}>
              Cancelar
            </button>
          ) : null}
        </div>

        <form className="task-form" onSubmit={handleSubmit}>
          <label>
            Titulo
            <input
              required
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="Ex.: Revisar PR"
            />
          </label>

          <label>
            Autor
            <input
              required
              value={form.author}
              onChange={(event) => setForm({ ...form, author: event.target.value })}
              placeholder="Ex.: Rafael"
            />
          </label>

          <label>
            Descricao
            <textarea
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="Detalhe curto da tarefa"
              rows={3}
            />
          </label>

          <div className="form-row">
            <label>
              Status
              <select
                value={form.status}
                onChange={(event) =>
                  setForm({ ...form, status: event.target.value as TaskStatus })
                }
              >
                {taskStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Prioridade
              <select
                value={form.priority}
                onChange={(event) =>
                  setForm({ ...form, priority: event.target.value as TaskPriority })
                }
              >
                {taskPriorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Salvando...' : editingTaskId ? 'Salvar tarefa' : 'Criar tarefa'}
          </button>
        </form>
      </section>

      <section className="task-panel" aria-labelledby="tasks-title">
        <div className="section-heading">
          <h2 id="tasks-title">Tarefas</h2>
          <button className="secondary-button" type="button" onClick={() => void loadTasks()}>
            Atualizar
          </button>
        </div>

        <label className="search-field">
          Buscar
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Titulo ou descricao"
          />
        </label>

        {errorMessage ? <p className="error-message">{errorMessage}</p> : null}
        {isLoadingTasks ? <p className="muted">Carregando tarefas...</p> : null}

        {!isLoadingTasks && tasks.length === 0 ? (
          <p className="muted">Nenhuma tarefa cadastrada.</p>
        ) : null}

        <div className="task-list">
          {tasks.map((task) => (
            <article className="task-item" key={task.id}>
              <div>
                <h3>{task.title}</h3>
                {task.description ? <p>{task.description}</p> : null}
                <dl>
                  <div>
                    <dt>Autor</dt>
                    <dd>{task.author}</dd>
                  </div>
                  <div>
                    <dt>Status</dt>
                    <dd>{task.status}</dd>
                  </div>
                  <div>
                    <dt>Prioridade</dt>
                    <dd>{task.priority}</dd>
                  </div>
                  <div>
                    <dt>Atualizada</dt>
                    <dd>{new Date(task.updatedAt).toLocaleString()}</dd>
                  </div>
                </dl>
              </div>

              <div className="task-actions">
                <button
                  className="secondary-button"
                  type="button"
                  disabled={actionTaskId === task.id}
                  onClick={() => void handleEdit(task)}
                >
                  Editar
                </button>
                <button
                  className="secondary-button"
                  type="button"
                  disabled={actionTaskId === task.id}
                  onClick={() => void handleStatusChange(task)}
                >
                  {getStatusActionLabel(task.status)}
                </button>
                <button
                  className="danger-button"
                  type="button"
                  disabled={actionTaskId === task.id}
                  onClick={() => void handleDelete(task)}
                >
                  Excluir
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
