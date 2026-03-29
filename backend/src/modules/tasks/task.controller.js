import { asyncHandler } from '../../utils/asyncHandler.js';
import { createTask, deleteTask, getTaskById, getTasks, updateTask } from './task.service.js';

export const createTaskHandler = asyncHandler(async (req, res) => {
  const task = await createTask(req.body, req.user);

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: task
  });
});

export const getTasksHandler = asyncHandler(async (req, res) => {
  const tasks = await getTasks(req.query, req.user);

  res.status(200).json({
    success: true,
    message: 'Tasks fetched successfully',
    data: tasks
  });
});

export const getTaskHandler = asyncHandler(async (req, res) => {
  const task = await getTaskById(req.params.taskId, req.user);

  res.status(200).json({
    success: true,
    message: 'Task fetched successfully',
    data: task
  });
});

export const updateTaskHandler = asyncHandler(async (req, res) => {
  const task = await updateTask(req.params.taskId, req.body, req.user);

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: task
  });
});

export const deleteTaskHandler = asyncHandler(async (req, res) => {
  await deleteTask(req.params.taskId, req.user);

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully'
  });
});
