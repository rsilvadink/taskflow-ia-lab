import type { Dispatch, DragEvent, FormEvent, SetStateAction } from 'react';
import { memo, useCallback, useEffect, useState } from 'react';
import type { Task, TaskPriority, TaskStatus } from '@taskflow/shared';
import { fetchApiHealth, formatApiStatus } from './services/healthService';
import { createTask, deleteTask, fetchTasks, updateTask } from './services/tasksService';

const taskStatuses: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];
const taskPriorities: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH'];

const statusLabels: Record<TaskStatus, string> = {
  TODO: 'A fazer',
  IN_PROGRESS: 'Em progresso',
  DONE: 'Concluída'
};

const priorityLabels: Record<TaskPriority, string> = {
  LOW: 'Baixa',
  MEDIUM: 'Média',
  HIGH: 'Alta'
};

type PriorityFilter = 'ALL' | TaskPriority;

const priorityFilters: PriorityFilter[] = ['ALL', 'HIGH', 'MEDIUM', 'LOW'];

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

interface TaskFormProps {
  editingTaskId: string | null;
  form: TaskFormState;
  isSubmitting: boolean;
  onCancel: () => void;
  onFormChange: Dispatch<SetStateAction<TaskFormState>>;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

function TaskForm({
  editingTaskId,
  form,
  isSubmitting,
  onCancel,
  onFormChange,
  onSubmit
}: TaskFormProps) {
  return (
    <section className="task-form-panel" aria-labelledby="task-form-title">
      <div className="section-heading">
        <h2 id="task-form-title">{editingTaskId ? 'Editar tarefa' : 'Nova tarefa'}</h2>
        {editingTaskId ? (
          <button className="ghost-button" type="button" onClick={onCancel}>
            Cancelar
          </button>
        ) : null}
      </div>

      <form className="task-form" onSubmit={onSubmit}>
        <label>
          <span className="field-label">Título</span>
          <input
            required
            value={form.title}
            onChange={(event) =>
              onFormChange((currentForm) => ({ ...currentForm, title: event.target.value }))
            }
            placeholder="Ex.: Revisar PR"
          />
        </label>

        <label>
          <span className="field-label">Autor</span>
          <input
            required
            value={form.author}
            onChange={(event) =>
              onFormChange((currentForm) => ({ ...currentForm, author: event.target.value }))
            }
            placeholder="Ex.: Rafael"
          />
        </label>

        <label>
          <span className="field-label">Descrição</span>
          <textarea
            value={form.description}
            onChange={(event) =>
              onFormChange((currentForm) => ({
                ...currentForm,
                description: event.target.value
              }))
            }
            placeholder="Detalhe curto da tarefa"
            rows={3}
          />
        </label>

        <div className="form-row">
          <label>
            <span className="field-label">Status</span>
            <select
              value={form.status}
              onChange={(event) =>
                onFormChange((currentForm) => ({
                  ...currentForm,
                  status: event.target.value as TaskStatus
                }))
              }
            >
              {taskStatuses.map((status) => (
                <option key={status} value={status}>
                  {statusLabels[status]}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="field-label">Prioridade</span>
            <select
              value={form.priority}
              onChange={(event) =>
                onFormChange((currentForm) => ({
                  ...currentForm,
                  priority: event.target.value as TaskPriority
                }))
              }
            >
              {taskPriorities.map((priority) => (
                <option key={priority} value={priority}>
                  {priorityLabels[priority]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando...' : editingTaskId ? 'Salvar tarefa' : 'Criar tarefa'}
        </button>
      </form>
    </section>
  );
}

interface TaskColumn {
  status: TaskStatus;
  tasks: Task[];
}

interface TaskBoardProps {
  actionTaskId: string | null;
  columns: TaskColumn[];
  draggingId: string | null;
  errorMessage: string | null;
  isLoadingTasks: boolean;
  onColumnDrop: (status: TaskStatus) => void;
  onDelete: (task: Task) => Promise<void>;
  onDragEnd: () => void;
  onDragStart: (task: Task) => void;
  onEdit: (task: Task) => void;
  onPriorityFilterChange: (filter: PriorityFilter) => void;
  onRefresh: () => Promise<void>;
  onSearchTermChange: Dispatch<SetStateAction<string>>;
  onStatusChange: (task: Task) => Promise<void>;
  priorityFilter: PriorityFilter;
  searchTerm: string;
  successMessage: string | null;
}

const TaskBoard = memo(function TaskBoard({
  actionTaskId,
  columns,
  draggingId,
  errorMessage,
  isLoadingTasks,
  onColumnDrop,
  onDelete,
  onDragEnd,
  onDragStart,
  onEdit,
  onPriorityFilterChange,
  onRefresh,
  onSearchTermChange,
  onStatusChange,
  priorityFilter,
  searchTerm,
  successMessage
}: TaskBoardProps) {
  return (
    <section aria-labelledby="board-title" className="board">
      <header className="board-header">
        <div>
          <h1 id="board-title">Quadro de tarefas</h1>
          <p className="board-subtitle">Arraste os cartões entre as colunas para mudar o status.</p>
        </div>

        <div className="board-toolbar">
          <label className="search-field">
            <span className="search-icon" aria-hidden="true">
              ⌕
            </span>
            <input
              value={searchTerm}
              onChange={(event) => onSearchTermChange(event.target.value)}
              placeholder="Buscar título, autor ou descrição"
              aria-label="Buscar tarefas"
            />
          </label>

          <button className="ghost-button" type="button" onClick={() => void onRefresh()}>
            Atualizar
          </button>

          <div className="priority-filter" role="group" aria-label="Filtrar por prioridade">
            {priorityFilters.map((filter) => (
              <button
                key={filter}
                type="button"
                className={
                  filter === priorityFilter ? 'filter-chip filter-chip-active' : 'filter-chip'
                }
                onClick={() => onPriorityFilterChange(filter)}
              >
                {filter === 'ALL' ? 'Todas' : priorityLabels[filter]}
              </button>
            ))}
          </div>
        </div>
      </header>

      {errorMessage ? <p className="error-message">{errorMessage}</p> : null}
      {successMessage ? (
        <p className="success-message" role="status">
          {successMessage}
        </p>
      ) : null}
      {isLoadingTasks ? <p className="muted">Carregando tarefas...</p> : null}

      <div className="kanban-grid">
        {columns.map((column) => (
          <section
            key={column.status}
            className={`kanban-column kanban-column-${column.status.toLowerCase()}`}
            aria-labelledby={`column-title-${column.status}`}
            onDragOver={(event: DragEvent<HTMLElement>) => event.preventDefault()}
            onDrop={(event: DragEvent<HTMLElement>) => {
              event.preventDefault();
              onColumnDrop(column.status);
            }}
          >
            <div className="kanban-column-header">
              <span className="kanban-column-title" id={`column-title-${column.status}`}>
                {statusLabels[column.status]}
              </span>
              <span className="kanban-column-count">{column.tasks.length}</span>
            </div>

            <div className="kanban-column-body">
              {column.tasks.map((task) => (
                <article
                  className="task-card"
                  key={task.id}
                  draggable
                  onDragStart={() => onDragStart(task)}
                  onDragEnd={onDragEnd}
                  style={draggingId === task.id ? { opacity: 0.4 } : undefined}
                >
                  <div className="task-card-top">
                    <h3>{task.title}</h3>
                    <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
                      {priorityLabels[task.priority]}
                    </span>
                  </div>

                  {task.description ? <p className="task-card-description">{task.description}</p> : null}

                  <div className="task-card-meta">
                    <div>
                      <span className="meta-label">Autor</span>
                      <span className="meta-value">{task.author}</span>
                    </div>
                    <div>
                      <span className="meta-label">Atualizada</span>
                      <span className="meta-value meta-mono">
                        {new Date(task.updatedAt).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="task-card-actions">
                    <button
                      className="ghost-button"
                      type="button"
                      disabled={actionTaskId === task.id}
                      onClick={() => onEdit(task)}
                    >
                      Editar
                    </button>
                    <button
                      className="advance-button"
                      type="button"
                      disabled={actionTaskId === task.id}
                      onClick={() => void onStatusChange(task)}
                    >
                      {getStatusActionLabel(task.status)}
                    </button>
                    <button
                      className="danger-button"
                      type="button"
                      disabled={actionTaskId === task.id}
                      onClick={() => void onDelete(task)}
                    >
                      Excluir
                    </button>
                  </div>
                </article>
              ))}

              {column.tasks.length === 0 ? (
                <div className="kanban-empty">solte um cartão aqui</div>
              ) : null}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
});

export default function App() {
  const [apiStatus, setApiStatus] = useState('verificando...');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [form, setForm] = useState<TaskFormState>(emptyForm);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [isLoadingTasks, setIsLoadingTasks] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionTaskId, setActionTaskId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('ALL');
  const [draggingId, setDraggingId] = useState<string | null>(null);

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

  useEffect(() => {
    if (!successMessage) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => setSuccessMessage(null), 5000);

    return () => window.clearTimeout(timeoutId);
  }, [successMessage]);

  const resetForm = useCallback(function resetForm() {
    setForm(emptyForm);
    setEditingTaskId(null);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      if (editingTaskId) {
        await updateTask(editingTaskId, form);
        setSuccessMessage('Tarefa salva com sucesso.');
      } else {
        await createTask(form);
        setSuccessMessage('Tarefa criada com sucesso.');
      }

      resetForm();
      await loadTasks();
    } catch (error) {
      setSuccessMessage(null);
      setErrorMessage(error instanceof Error ? error.message : 'Erro ao salvar tarefa');
    } finally {
      setIsSubmitting(false);
    }
  }

  const handleEdit = useCallback(function handleEdit(task: Task) {
    setEditingTaskId(task.id);
    setForm({
      title: task.title,
      author: task.author,
      description: task.description,
      status: task.status,
      priority: task.priority
    });
  }, []);

  const applyStatusUpdate = useCallback(async function applyStatusUpdate(
    task: Task,
    nextStatus: TaskStatus
  ) {
    if (task.status === nextStatus) {
      return;
    }

    setActionTaskId(task.id);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await updateTask(task.id, { status: nextStatus });
      setSuccessMessage(`Status salvo como ${statusLabels[nextStatus]}.`);
      await loadTasks();
    } catch (error) {
      setSuccessMessage(null);
      setErrorMessage(error instanceof Error ? error.message : 'Erro ao atualizar status');
    } finally {
      setActionTaskId(null);
    }
  }, [loadTasks]);

  const handleStatusChange = useCallback(function handleStatusChange(task: Task) {
    return applyStatusUpdate(task, getNextStatus(task.status));
  }, [applyStatusUpdate]);

  const handleColumnDrop = useCallback(function handleColumnDrop(targetStatus: TaskStatus) {
    const draggedTask = tasks.find((task) => task.id === draggingId);
    setDraggingId(null);

    if (draggedTask) {
      void applyStatusUpdate(draggedTask, targetStatus);
    }
  }, [applyStatusUpdate, draggingId, tasks]);

  const handleDelete = useCallback(async function handleDelete(task: Task) {
    const confirmed = window.confirm(`Excluir "${task.title}"?`);

    if (!confirmed) {
      return;
    }

    setActionTaskId(task.id);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await deleteTask(task.id);
      setSuccessMessage('Tarefa excluída com sucesso.');

      await loadTasks();
    } catch (error) {
      setSuccessMessage(null);
      setErrorMessage(error instanceof Error ? error.message : 'Erro ao excluir tarefa');
    } finally {
      setActionTaskId(null);
    }
  }, [loadTasks]);

  const visibleTasks =
    priorityFilter === 'ALL' ? tasks : tasks.filter((task) => task.priority === priorityFilter);

  const columns: TaskColumn[] = taskStatuses.map((status) => ({
    status,
    tasks: visibleTasks.filter((task) => task.status === status)
  }));

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">T</div>
          <div className="brand-text">
            <span className="brand-name">TaskFlow</span>
            <span className="brand-tagline">Gestão de tarefas</span>
          </div>
        </div>

        <div className="api-status">
          <span className="api-status-label">API</span>
          <span className="api-status-value">
            <span className="api-status-dot" aria-hidden="true" />
            {apiStatus}
          </span>
        </div>

        <TaskForm
          editingTaskId={editingTaskId}
          form={form}
          isSubmitting={isSubmitting}
          onCancel={resetForm}
          onFormChange={setForm}
          onSubmit={handleSubmit}
        />
      </aside>

      <TaskBoard
        actionTaskId={actionTaskId}
        columns={columns}
        draggingId={draggingId}
        errorMessage={errorMessage}
        isLoadingTasks={isLoadingTasks}
        onColumnDrop={handleColumnDrop}
        onDelete={handleDelete}
        onDragEnd={() => setDraggingId(null)}
        onDragStart={(task) => setDraggingId(task.id)}
        onEdit={handleEdit}
        onPriorityFilterChange={setPriorityFilter}
        onRefresh={loadTasks}
        onSearchTermChange={setSearchTerm}
        onStatusChange={handleStatusChange}
        priorityFilter={priorityFilter}
        searchTerm={searchTerm}
        successMessage={successMessage}
      />
    </main>
  );
}
