import { ApiError } from '../../utils/apiError.js';
import { Task } from './task.model.js';

export const createTask = async (payload, user) => {
  return Task.create({
    ...payload,
    owner: user._id
  });
};

export const getTasks = async (filters, user) => {
  const query = {};

  if (user.role !== 'admin') {
    query.owner = user._id;
  }

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.priority) {
    query.priority = filters.priority;
  }

  if (filters.search) {
    query.title = { $regex: filters.search, $options: 'i' };
  }

  return Task.find(query).populate('owner', 'name email role').sort({ createdAt: -1 });
};

export const getTaskById = async (taskId, user) => {
  const task = await Task.findById(taskId).populate('owner', 'name email role');

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  if (user.role !== 'admin' && task.owner._id.toString() !== user._id.toString()) {
    throw new ApiError(403, 'You are not allowed to access this task');
  }

  return task;
};

export const updateTask = async (taskId, payload, user) => {
  const task = await getTaskById(taskId, user);
  Object.assign(task, payload);
  await task.save();
  return task;
};

export const deleteTask = async (taskId, user) => {
  const task = await getTaskById(taskId, user);
  await task.deleteOne();
};
