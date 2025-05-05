'use client';

import { useRouter } from 'next/navigation';
import { Task, useTasks } from '@/context/TaskContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDate, getPriorityColor, getStatusColor, isOverdue } from '@/lib/utils';
import { CheckCircle, Clock, Pencil, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useState } from 'react';
import { motion } from 'framer-motion';

export default function TaskList({ tasks }: { tasks: Task[] }) {
  const router = useRouter();
  const { deleteTask } = useTasks();
  const { user } = useAuth();
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleStatusChange = (task: Task) => {
    router.push(`/tasks/${task._id}`);
  };

  const handleEdit = (taskId: string) => {
    router.push(`/tasks/${taskId}/edit`);
  };

  const handleDelete = async () => {
    if (!deleteTaskId) return;
    
    setIsDeleting(true);
    try {
      await deleteTask(deleteTaskId);
    } catch (error) {
      console.error('Error deleting task:', error);
    } finally {
      setIsDeleting(false);
      setDeleteTaskId(null);
    }
  };

  return (
    <div className="space-y-3">
      {tasks.map((task, index) => (
        <motion.div
          key={task._id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className="flex justify-between items-center p-3 border rounded-lg hover:bg-accent/20 transition-colors"
          onClick={() => router.push(`/tasks/${task._id}`)}
        >
          <div className="flex items-start gap-3 flex-1 cursor-pointer">
            <div className="mt-1">
              {task.status === 'completed' ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <Clock 
                  className={`h-5 w-5 ${isOverdue(task.dueDate) && task.status !== 'completed' ? 'text-red-500' : 'text-gray-400'}`} 
                />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <h3 className="font-medium truncate">{task.title}</h3>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline">{task.priority}</Badge>
                  <Badge className={getStatusColor(task.status)}>
                    {task.status}
                  </Badge>
                  {isOverdue(task.dueDate) && task.status !== 'completed' && (
                    <Badge variant="destructive">Overdue</Badge>
                  )}
                </div>
              </div>
              
              <div className="flex flex-col xs:flex-row gap-1 xs:gap-3 text-sm text-muted-foreground mt-1">
                <span>Due: {formatDate(task.dueDate)}</span>
                <span className="hidden xs:inline">•</span>
                <span>Assigned to: {task.assignedTo.name}</span>
              </div>
            </div>
          </div>
          
          {user && task.createdBy._id === user._id && (
            <div className="flex items-center gap-2 ml-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  handleEdit(task._id);
                }}
              >
                <Pencil className="h-4 w-4" />
                <span className="sr-only">Edit</span>
              </Button>
              
              <AlertDialog open={deleteTaskId === task._id} onOpenChange={(open) => {
                if (!open) setDeleteTaskId(null);
              }}>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteTaskId(task._id);
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                    <span className="sr-only">Delete</span>
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Task</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete this task? This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={(e) => {
                        e.preventDefault();
                        handleDelete();
                      }}
                      disabled={isDeleting}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {isDeleting ? 'Deleting...' : 'Delete'}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
}