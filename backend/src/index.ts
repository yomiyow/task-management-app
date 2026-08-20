import express, { type Express } from 'express';
import { router as taskRoute } from './routes/task.route.js';
import cors from 'cors';

const app: Express = express();

app.use(cors());
app.use(express.json());
app.use('/api', taskRoute);

app.listen(3000, () => {
  console.log(`Server listening on http://localhost:3000`);
});