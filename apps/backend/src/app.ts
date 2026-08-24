import express from 'express';
import { corsMiddleware } from './middleware/corsMiddleware';
import { errorHandler } from './middleware/errorHandler';
import { notFoundHandler } from './middleware/notFoundHandler';
import { healthRoutes } from './routes/healthRoutes';
import { tasksRoutes } from './routes/tasksRoutes';

export const app = express();

app.use(corsMiddleware);
app.use(express.json());
app.use(healthRoutes);
app.use(tasksRoutes);
app.use(notFoundHandler);
app.use(errorHandler);
