import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import type { Task, TaskFormData } from '../../types/task.type';

interface AddTaskModalProps {
  modalRef: React.RefObject<HTMLDialogElement | null>;
  onTaskAdded: (newTask: Task) => void;
}

export const AddTaskModal = ({ modalRef, onTaskAdded }: AddTaskModalProps) => {
  const [formData, setFormData] = useState<TaskFormData>({
    title: '',
    description: ''
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const res = await fetch(`http://localhost:3000/api/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
        })
      })

      if (!res.ok) {
        throw new Error('Failed to add new task. Please try again.');
      }

      const newTask = await res.json();

      // update the task state
      onTaskAdded(newTask)

      // clear form values
      setFormData({ title: '', description: '' });

    } catch (error) {
      console.error(error);
      alert(error);
    }
  };

  return (
    <dialog ref={modalRef} id="add-task-modal" className="modal">
      <div className="modal-box">
        <h3 className="font-bold text-lg">Add new Task</h3>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 mt-5">
          <label className="floating-label">
            <span>Task name</span>
            <input
              type="text"
              required
              placeholder="Enter task name"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="input w-full"
            />
          </label>

          <label className="floating-label">
            <span>Description</span>
            <textarea
              placeholder="Enter task description"
              name="description"
              value={formData.description ?? ''}
              onChange={handleChange}
              className="textarea w-full"
            >
            </textarea>
          </label>

          <button type="submit" className="btn btn-primary">Add Task</button>
        </form>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  );
};