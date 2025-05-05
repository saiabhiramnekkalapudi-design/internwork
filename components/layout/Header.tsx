'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './ThemeToggle';
import { useRouter } from 'next/navigation';
import { 
  Bell, 
  CheckCircle, 
  ChevronDown, 
  ClipboardList, 
  LogOut, 
  Menu, 
  User 
} from 'lucide-react';
import { useNotifications } from '@/context/NotificationContext';
import { useEffect, useState } from 'react';
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from '@/components/ui/popover';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Sheet, 
  SheetContent, 
  SheetTrigger 
} from '@/components/ui/sheet';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

export function Header() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { 
    notifications, 
    unreadCount, 
    fetchNotifications, 
    markAsRead, 
    markAllAsRead 
  } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user, fetchNotifications]);

  if (!user) {
    return null;
  }

  const handleMarkAsRead = async (id: string) => {
    await markAsRead(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[240px] sm:w-[300px]">
              <nav className="flex flex-col gap-4 pt-4">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground rounded-md"
                >
                  <ClipboardList className="h-4 w-4" />
                  Dashboard
                </Link>
                <Link
                  href="/tasks"
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground rounded-md"
                >
                  <ClipboardList className="h-4 w-4" />
                  All Tasks
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
          
          <Link href="/dashboard" className="flex items-center gap-2">
            <ClipboardList className="h-6 w-6" />
            <span className="text-xl font-bold hidden md:inline-block">TaskFlow</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-4 ml-6">
            <Link
              href="/dashboard"
              className="text-sm font-medium hover:text-primary"
            >
              Dashboard
            </Link>
            <Link
              href="/tasks"
              className="text-sm font-medium hover:text-primary"
            >
              All Tasks
            </Link>
          </nav>
        </div>
        
        <div className="flex items-center gap-3">
          <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white"
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </motion.span>
                )}
                <span className="sr-only">Notifications</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
              <div className="flex items-center justify-between p-3 border-b">
                <h3 className="font-semibold">Notifications</h3>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => markAllAsRead()}
                >
                  Mark all read
                </Button>
              </div>
              <div className="max-h-[300px] overflow-y-auto">
                <AnimatePresence>
                  {notifications.length > 0 ? (
                    notifications.slice(0, 10).map((notification) => (
                      <motion.div
                        key={notification._id}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        onClick={() => handleMarkAsRead(notification._id)}
                        className={cn(
                          "p-3 border-b cursor-pointer hover:bg-accent transition-colors",
                          notification.isRead ? "" : "bg-muted/40"
                        )}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <p className="text-sm font-medium">{notification.sender.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(notification.createdAt), 'MMM d, h:mm a')}
                          </p>
                        </div>
                        <p className="text-sm">{notification.message}</p>
                        {!notification.isRead && (
                          <div className="flex items-center justify-end mt-1">
                            <span className="flex h-2 w-2 rounded-full bg-blue-500"></span>
                          </div>
                        )}
                      </motion.div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                      No notifications
                    </div>
                  )}
                </AnimatePresence>
              </div>
              {notifications.length > 10 && (
                <div className="p-2 text-center border-t">
                  <Button variant="ghost" size="sm" onClick={() => {
                    setIsOpen(false);
                    router.push('/notifications');
                  }}>
                    View all
                  </Button>
                </div>
              )}
            </PopoverContent>
          </Popover>
          
          <ThemeToggle />
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1">
                <span className="hidden sm:inline-block">{user.name}</span>
                <User className="h-4 w-4 sm:hidden" />
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/profile')}>
                <User className="h-4 w-4 mr-2" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => logout()}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}