import type { Request, Response } from 'express';
import type { Task } from '../types/task.type';
import { db } from '../config/postgre';

export const getTasks = async (req: Request, res: Response) => {
  const { search = '', status = 'all' } = req.query;

  const tasks = await db.any<Task>(
    `SELECT *
     FROM tasks 
     WHERE
       title ILIKE $(search)
       AND (
        $(status) = 'all'
        OR ($(status) = 'completed' AND is_completed = TRUE)
        OR ($(status) = 'incomplete' AND is_completed = FALSE)
       )
     ORDER BY created_at DESC`,
    {
      search: `%${search}%`,
      status
    }
  );

  res.status(200).json(tasks);
};

export const createTask = async (req: Request, res: Response) => {
  const { title, description } = req.body;

  const newTask = await db.one(
    `INSERT INTO tasks (title, description)
     VALUES ($(title), $(description))
     RETURNING *`,
    {
      title: title.trim(),
      description: description?.trim() || null,
    }
  )

  res.status(201).json(newTask);
};

export const editTask = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, description } = req.body;

  const updatedTask = await db.oneOrNone<Task | null>(
    `UPDATE tasks
     SET 
       title = $(title),
       description = $(description),
       updated_at = NOW()
     WHERE id = $(id)
     RETURNING *`,
    {
      id,
      title: title.trim(),
      description: description?.trim() || null,
    }
  );

  if (!updatedTask) {
    return res.status(404).json({ message: 'Task not found' });
  }

  res.status(200).json(updatedTask);
};

export const deleteTask = async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await db.result('DELETE FROM tasks WHERE id = $1', [id]);

  if (result.rowCount === 0) {
    return res.status(404).json({ message: 'Task not found' });
  }

  res.status(200).json({ message: 'Task sucessfully deleted!', })
};

export const toggleTaskCompletion = async (req: Request, res: Response) => {
  const { id } = req.params;

  const updatedTask = await db.oneOrNone(
    `UPDATE tasks
     SET 
       is_completed = NOT is_completed,
       updated_at = NOW()
     WHERE id = $(id)
     RETURNING *`,
    { id }
  );

  res.status(200).json({
    message: 'Task completion updated successfully!',
    task: updatedTask
  })
};