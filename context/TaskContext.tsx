'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import axios from 'axios';
import { toast } from 'sonner';

export interface Task {
  _id: string;
  title: string;
  description: string;
  dueDate: string;
  status: 'pending' | 'in progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  createdBy: {
    _id: string;
    name: string;
  };
  assignedTo: {
    _id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface TaskContextType {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  fetchTasks: () => Promise<void>;
  fetchAssignedTasks: () => Promise<void>;
  fetchCreatedTasks: () => Promise<void>;
  fetchOverdueTasks: () => Promise<void>;
  createTask: (taskData: Omit<Task, '_id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTask: (id: string, taskData: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  searchTasks: (query: string) => Promise<void>;
  filterTasks: (filters: { status?: string, priority?: string, dueDate?: string }) => Promise<void>;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/tasks');
      setTasks(res.data.tasks);
      setError(null);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to fetch tasks');
      toast.error(error.response?.data?.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignedTasks = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/tasks/assigned');
      setTasks(res.data.tasks);
      setError(null);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to fetch assigned tasks');
      toast.error(error.response?.data?.message || 'Failed to fetch assigned tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchCreatedTasks = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/tasks/created');
      setTasks(res.data.tasks);
      setError(null);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to fetch created tasks');
      toast.error(error.response?.data?.message || 'Failed to fetch created tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchOverdueTasks = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/tasks/overdue');
      setTasks(res.data.tasks);
      setError(null);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to fetch overdue tasks');
      toast.error(error.response?.data?.message || 'Failed to fetch overdue tasks');
    } finally {
      setLoading(false);
    }
  };

  const createTask = async (taskData: Omit<Task, '_id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setLoading(true);
      const res = await axios.post('/api/tasks', taskData);
      setTasks([...tasks, res.data.task]);
      toast.success('Task created successfully');
      setError(null);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to create task');
      toast.error(error.response?.data?.message || 'Failed to create task');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateTask = async (id: string, taskData: Partial<Task>) => {
    try {
      setLoading(true);
      const res = await axios.put(`/api/tasks/${id}`, taskData);
      setTasks(tasks.map(task => task._id === id ? { ...task, ...res.data.task } : task));
      toast.success('Task updated successfully');
      setError(null);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to update task');
      toast.error(error.response?.data?.message || 'Failed to update task');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      setLoading(true);
      await axios.delete(`/api/tasks/${id}`);
      setTasks(tasks.filter(task => task._id !== id));
      toast.success('Task deleted successfully');
      setError(null);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to delete task');
      toast.error(error.response?.data?.message || 'Failed to delete task');
    } finally {
      setLoading(false);
    }
  };

  const searchTasks = async (query: string) => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/tasks/search?q=${query}`);
      setTasks(res.data.tasks);
      setError(null);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to search tasks');
      toast.error(error.response?.data?.message || 'Failed to search tasks');
    } finally {
      setLoading(false);
    }
  };

  const filterTasks = async (filters: { status?: string, priority?: string, dueDate?: string }) => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.priority) queryParams.append('priority', filters.priority);
      if (filters.dueDate) queryParams.append('dueDate', filters.dueDate);
      
      const res = await axios.get(`/api/tasks/filter?${queryParams.toString()}`);
      setTasks(res.data.tasks);
      setError(null);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to filter tasks');
      toast.error(error.response?.data?.message || 'Failed to filter tasks');
    } finally {
      setLoading(false);
    }
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        loading,
        error,
        fetchTasks,
        fetchAssignedTasks,
        fetchCreatedTasks,
        fetchOverdueTasks,
        createTask,
        updateTask,
        deleteTask,
        searchTasks,
        filterTasks,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}