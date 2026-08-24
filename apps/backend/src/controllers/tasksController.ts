import type { Request, Response } from 'express';
import type { Task } from '@taskflow/shared';
import { tasksService } from '../services/tasksService';

export async function listTasks(request: Request, response: Response<Task[]>) {
  const tasks = await tasksService.listTasks(request.query.search);
  response.status(200).json(tasks);
}

export async function getTask(request: Request<{ id: string }>, response: Response<Task>) {
  const task = await tasksService.getTask(request.params.id);
  response.status(200).json(task);
}

export async function createTask(request: Request, response: Response<Task>) {
  const task = await tasksService.createTask(request.body);
  response.status(201).json(task);
}

export async function updateTask(request: Request<{ id: string }>, response: Response<Task>) {
  const task = await tasksService.updateTask(request.params.id, request.body);
  response.status(200).json(task);
}

export async function deleteTask(request: Request<{ id: string }>, response: Response) {
  await tasksService.deleteTask(request.params.id);
  response.sendStatus(204);
}
