'use client';

import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTasks } from '@/context/TaskContext';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import TaskList from '@/components/dashboard/TaskList';
import { TaskStats } from '@/components/dashboard/TaskStats';
import { CalendarClock, CheckCircle, Clock, Plus } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const { user } = useAuth();
  const { tasks, loading, fetchTasks, fetchAssignedTasks, fetchCreatedTasks, fetchOverdueTasks } = useTasks();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user, fetchTasks]);

  if (!user) {
    return null;
  }

  const handleTabChange = (value: string) => {
    switch (value) {
      case 'all':
        fetchTasks();
        break;
      case 'assigned':
        fetchAssignedTasks();
        break;
      case 'created':
        fetchCreatedTasks();
        break;
      case 'overdue':
        fetchOverdueTasks();
        break;
      default:
        fetchTasks();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <motion.h1 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl font-bold tracking-tight"
            >
              Dashboard
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-muted-foreground"
            >
              Welcome back, {user.name}
            </motion.p>
          </div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Button onClick={() => router.push('/tasks/create')}>
              <Plus className="mr-2 h-4 w-4" /> New Task
            </Button>
          </motion.div>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <TaskStats />
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Tabs defaultValue="all" onValueChange={handleTabChange}>
            <div className="flex justify-between items-center mb-4">
              <TabsList>
                <TabsTrigger value="all" className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span className="hidden sm:inline-block">All</span>
                </TabsTrigger>
                <TabsTrigger value="assigned" className="flex items-center gap-1">
                  <CheckCircle className="h-4 w-4" />
                  <span className="hidden sm:inline-block">Assigned to me</span>
                </TabsTrigger>
                <TabsTrigger value="created" className="flex items-center gap-1">
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline-block">Created by me</span>
                </TabsTrigger>
                <TabsTrigger value="overdue" className="flex items-center gap-1">
                  <CalendarClock className="h-4 w-4" />
                  <span className="hidden sm:inline-block">Overdue</span>
                </TabsTrigger>
              </TabsList>
              
              <Link href="/tasks">
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            </div>
            
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>Recent Tasks</CardTitle>
                <CardDescription>
                  Your most recent tasks and their status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TabsContent value="all" className="space-y-4">
                  {loading ? (
                    <TaskListSkeleton />
                  ) : tasks.length > 0 ? (
                    <TaskList tasks={tasks.slice(0, 5)} />
                  ) : (
                    <EmptyState />
                  )}
                </TabsContent>
                
                <TabsContent value="assigned" className="space-y-4">
                  {loading ? (
                    <TaskListSkeleton />
                  ) : tasks.length > 0 ? (
                    <TaskList tasks={tasks.slice(0, 5)} />
                  ) : (
                    <EmptyState message="No tasks assigned to you" />
                  )}
                </TabsContent>
                
                <TabsContent value="created" className="space-y-4">
                  {loading ? (
                    <TaskListSkeleton />
                  ) : tasks.length > 0 ? (
                    <TaskList tasks={tasks.slice(0, 5)} />
                  ) : (
                    <EmptyState message="You haven't created any tasks" />
                  )}
                </TabsContent>
                
                <TabsContent value="overdue" className="space-y-4">
                  {loading ? (
                    <TaskListSkeleton />
                  ) : tasks.length > 0 ? (
                    <TaskList tasks={tasks.slice(0, 5)} />
                  ) : (
                    <EmptyState message="No overdue tasks" actionLabel="Good job!" />
                  )}
                </TabsContent>
              </CardContent>
            </Card>
          </Tabs>
        </motion.div>
      </main>
    </div>
  );
}

function EmptyState({ message = "No tasks found", actionLabel = "Create task" }) {
  const router = useRouter();
  
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Clock className="h-12 w-12 text-muted-foreground mb-4" />
      <h3 className="text-lg font-medium">{message}</h3>
      <p className="text-sm text-muted-foreground mb-4">
        {message === "No overdue tasks" 
          ? "You don't have any overdue tasks" 
          : "Get started by creating a new task"}
      </p>
      {message !== "No overdue tasks" && (
        <Button onClick={() => router.push('/tasks/create')}>
          <Plus className="mr-2 h-4 w-4" /> {actionLabel}
        </Button>
      )}
    </div>
  );
}

function TaskListSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-3 border rounded-lg">
          <Skeleton className="h-4 w-4 rounded-full" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-3 w-2/3" />
          </div>
          <Skeleton className="h-6 w-16" />
        </div>
      ))}
    </div>
  );
}