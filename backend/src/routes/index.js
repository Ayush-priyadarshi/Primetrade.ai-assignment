import { Router } from 'express';

import { authRouter } from '../modules/auth/auth.routes.js';
import { taskRouter } from '../modules/tasks/task.routes.js';

const router = Router();

router.use('/auth', authRouter);
router.use('/tasks', taskRouter);

export { router };
