import express, { type NextFunction, type Request, type Response, type Router } from 'express';
import { createTask, deleteTask, editTask, getTasks, toggleTaskCompletion } from '../controllers/task.controller';

export const router: Router = express.Router();

router.get('/tasks', getTasks);
router.post('/tasks', createTask);
router.patch('/tasks/:id', editTask);
router.patch('/tasks/:id/toggle', toggleTaskCompletion);
router.delete('/tasks/:id', deleteTask);

// route error middleware
router.use('/tasks', (err: Error, req: Request, res: Response, next: NextFunction) => {
  res.status(500).json({
    message: "Task route error",
    error: err.message
  });
});