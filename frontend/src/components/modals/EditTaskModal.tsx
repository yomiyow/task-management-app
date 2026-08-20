import { useState, type ChangeEvent, type SubmitEvent } from "react";
import type { Task, TaskFormData } from "../../types/task.type";

interface EditTaskModalProps {
  task: Task | null;
  onTaskUpdated: (updated: Task) => void;
  modalRef: React.RefObject<HTMLDialogElement | null>;
}

export const EditTaskModal = ({ task, onTaskUpdated, modalRef }: EditTaskModalProps) => {
  const [formData, setFormData] = useState<TaskFormData>({
    title: task?.title ?? '',
    description: task?.description ?? ''
  });
  const [prevTaskId, setPrevTaskId] = useState(task?.id);

  // reset form values when a new modal is opened
  if (task?.id !== prevTaskId) {
    setPrevTaskId(task?.id);
    setFormData({
      title: task?.title ?? '',
      description: task?.description ?? '',
    });
  }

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
      const res = await fetch(`http://localhost:3000/api/tasks/${task?.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
        })
      })

      if (!res.ok) throw new Error('Failed to update task!');

      const updatedTask = await res.json();

      onTaskUpdated(updatedTask);

    } catch (error) {
      console.error(error)
    }
  };

  return (
    <dialog ref={modalRef} id="edit-task-modal" className="modal">
      <div className="modal-box">
        <h3 className="font-bold text-lg">Edit Task</h3>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 mt-5">
          <label className="floating-label">
            <span>Task name</span>
            <input
              type="text"
              required
              placeholder="Enter new task name"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="input w-full"
            />
          </label>

          <label className="floating-label">
            <span>Description</span>
            <textarea
              placeholder="Enter new task description"
              name="description"
              value={formData.description ?? ''}
              onChange={handleChange}
              className="textarea w-full"
            >
            </textarea>
          </label>

          <button type="submit" className="btn btn-primary">Update Task</button>
        </form>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  );
};