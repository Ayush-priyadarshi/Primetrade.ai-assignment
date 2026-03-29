import { Router } from 'express';

import { ROLES } from '../../constants/roles.js';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  createTaskHandler,
  deleteTaskHandler,
  getTaskHandler,
  getTasksHandler,
  updateTaskHandler
} from './task.controller.js';
import {
  createTaskSchema,
  objectIdSchema,
  taskQuerySchema,
  updateTaskSchema
} from './task.schema.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: CRUD operations for tasks
 */

/**
 * @swagger
 * /api/v1/tasks:
 *   get:
 *     summary: Get tasks for the logged-in user or all tasks for admin
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tasks fetched successfully
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Task created successfully
 */
router
  .route('/')
  .get(authenticate, validateRequest({ query: taskQuerySchema }), getTasksHandler)
  .post(authenticate, validateRequest({ body: createTaskSchema }), createTaskHandler);

/**
 * @swagger
 * /api/v1/tasks/admin/all:
 *   get:
 *     summary: Admin-only task overview
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tasks fetched successfully
 */
router.get(
  '/admin/all',
  authenticate,
  authorize(ROLES.ADMIN),
  validateRequest({ query: taskQuerySchema }),
  getTasksHandler
);

/**
 * @swagger
 * /api/v1/tasks/{taskId}:
 *   get:
 *     summary: Get a single task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task fetched successfully
 *   patch:
 *     summary: Update a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Task updated successfully
 *   delete:
 *     summary: Delete a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Task deleted successfully
 */
router
  .route('/:taskId')
  .get(authenticate, validateRequest({ params: objectIdSchema }), getTaskHandler)
  .patch(authenticate, validateRequest({ params: objectIdSchema, body: updateTaskSchema }), updateTaskHandler)
  .delete(authenticate, validateRequest({ params: objectIdSchema }), deleteTaskHandler);

export { router as taskRouter };
