import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask
} from '../controllers/tasksController';

export const tasksRoutes = Router();

tasksRoutes.get('/api/tasks', listTasks);
tasksRoutes.get('/api/tasks/:id', getTask);
tasksRoutes.post('/api/tasks', createTask);
tasksRoutes.put('/api/tasks/:id', updateTask);
tasksRoutes.delete('/api/tasks/:id', deleteTask);
