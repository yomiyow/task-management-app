import { useEffect, useRef, useState } from 'react';
import './App.css';
import { AddTaskModal } from './components/modals/AddTaskModal';
import type { TaskStatus, Task } from './types/task.type';
import { PenLine, Trash } from 'lucide-react';
import { EditTaskModal } from './components/modals/EditTaskModal';

function App() {
  // refs
  const addTaskModalRef = useRef<HTMLDialogElement>(null);
  const editTaskModalRef = useRef<HTMLDialogElement>(null);

  // task states
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');

  // filter states
  const [search, setSearch] = useState<string>('');
  const [status, setStatus] = useState<TaskStatus>('all');

  // error & loading state
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    const fetchTasks = async () => {
      await Promise.resolve();

      setIsLoading(true);
      setError('');

      try {
        const params = new URLSearchParams();
        params.set('search', debouncedSearch);
        params.set('status', status);

        const res = await fetch(`http://localhost:3000/api/tasks?${params.toString()}`);

        if (!res.ok) {
          throw new Error('Unable to load your task. Please try again!');
        }

        const data = await res.json();
        setTasks(data);

      } catch (error) {
        if (error instanceof Error) {
          setError(error.message);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchTasks();
  }, [debouncedSearch, status]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => clearTimeout(timeout);
  }, [search]);

  const handleOpenAddTaskModal = () => {
    addTaskModalRef.current?.showModal();
  };

  const handleTaskAdded = (newTask: Task) => {
    setTasks((prev) => ([
      newTask,
      ...prev
    ]));

    addTaskModalRef.current?.close();
  };

  const handleTaskCompletion = async (id: string, currentTaskStatus: boolean) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id
          ? { ...task, is_completed: !currentTaskStatus }
          : task
      )
    );

    try {
      const res = await fetch(`http://localhost:3000/api/tasks/${id}/toggle`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });

      if (!res.ok) {
        throw new Error('Failed to update task status. Please try again!');
      }

    } catch (error) {
      console.error(error);
      alert(error);
      return;
    }
  };

  const handleOpenEditTaskModal = (task: Task) => {
    setSelectedTask(task);
    editTaskModalRef.current?.showModal();
  };

  const handleTaskUpdated = (updatedTask: Task) => {
    setTasks((tasks) =>
      tasks.map((task) =>
        task.id === updatedTask.id ? updatedTask : task
      )
    )

    editTaskModalRef.current?.close();
  };

  const handleDeleteTask = async (id: string) => {

    setTasks((prev) => prev.filter((task) => task.id !== id));

    try {
      const res = await fetch(`http://localhost:3000/api/tasks/${id}`, {
        method: 'DELETE'
      })
      if (!res.ok) {
        throw new Error(`Can't delete the task!`);
      }
    } catch (error) {
      console.error(error)
    }
  };

  // show only filtered tasks
  const visibleTasks = tasks.filter((task) => {
    if (status === 'completed') return task.is_completed;
    if (status === 'incomplete') return !task.is_completed;
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto h-screen py-10 px-4 flex flex-col">

      <div className="flex flex-col justify-between gap-2 mb-10 sm:flex-row">
        <h1 className="text-3xl font-bold">Task Manager</h1>
        <button
          className="btn btn-primary w-fit"
          onClick={handleOpenAddTaskModal}
        >
          Add Task
        </button>
      </div>

      <div className="flex flex-col justify-between gap-2 md:flex-row">

        {/* search filter */}
        <label className="input">
          <svg className="h-[1em] opacity-50" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <g
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeWidth="2.5"
              fill="none"
              stroke="currentColor"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.3-4.3"></path>
            </g>
          </svg>
          <input
            type="search"
            required
            placeholder="Search task..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input"
          />
        </label>

        {/* status filters */}
        <form className="filter">
          <input
            type="reset"
            value="×"
            onClick={() => setStatus('all')}
            className="btn btn-square"
          />
          <input
            type="radio"
            name="filters"
            checked={status === 'completed'}
            aria-label="Completed"
            onChange={() => setStatus('completed')}
            className="btn"
          />
          <input
            type="radio"
            name="filters"
            checked={status === 'incomplete'}
            aria-label="Incomplete"
            onChange={() => setStatus('incomplete')}
            className="btn"
          />
        </form>
      </div>

      {
        isLoading ? (
          <div className="flex justify-center items-center h-full" >
            <span className="loading loading-spinner loading-md" />
          </div>
        ) : error ? (
          // error UI
          <div className="flex justify-center items-center h-full">
            {error}
          </div>
        ) : visibleTasks.length === 0 ? (
          <div className="flex flex-col justify-center items-center h-full text-base-content/50 gap-2">
            {(search || (status !== 'all')) ? (
              // filter ui
              <>
                <p>No tasks match your search or filter.</p>
                <button className="btn btn-sm btn-ghost"
                  onClick={() => {
                    setSearch('');
                    setStatus('all');
                  }}
                >
                  Clear filters
                </button>
              </>
            ) : (
              // empty ui
              <p>No tasks yet. Add one to get started!</p>
            )}
          </div>
        ) : (
          // list of task
          <ul className="list bg-base-100 mt-5 flex-1 max-h-full overflow-y-auto">
            {visibleTasks.map((task) => (
              <li key={task.id} className="list-row px-0 group">
                <input
                  type="checkbox"
                  checked={task.is_completed}
                  onChange={() => handleTaskCompletion(task.id, task.is_completed)}
                  className="checkbox"
                />
                <div className={`${task.is_completed ? 'line-through text-base-content/50' : ''}`}>{task.title}</div>
                <button className="btn btn-sm btn-square btn-ghost opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => handleOpenEditTaskModal((task))}
                >
                  <PenLine size={16} />
                </button>
                <button className="btn btn-error btn-sm btn-square btn-ghost opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => handleDeleteTask(task.id)}
                >
                  <Trash size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}

      {/* modals */}
      <AddTaskModal modalRef={addTaskModalRef} onTaskAdded={handleTaskAdded} />
      <EditTaskModal task={selectedTask} modalRef={editTaskModalRef} onTaskUpdated={handleTaskUpdated} />
    </div>
  );
};

export default App;
