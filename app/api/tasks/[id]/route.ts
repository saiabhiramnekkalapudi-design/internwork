import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Task from '@/models/Task';
import { getCurrentUser } from '@/lib/auth';
import Notification from '@/models/Notification';

// Get a specific task
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }
    
    const taskId = params.id;
    
    await connectToDatabase();
    
    const task = await Task.findById(taskId)
      .populate('createdBy', 'name')
      .populate('assignedTo', 'name');
    
    if (!task) {
      return NextResponse.json(
        { message: 'Task not found' },
        { status: 404 }
      );
    }
    
    // Check if user has permission to view this task
    if (
      task.createdBy._id.toString() !== user._id.toString() &&
      task.assignedTo._id.toString() !== user._id.toString()
    ) {
      return NextResponse.json(
        { message: 'Not authorized to view this task' },
        { status: 403 }
      );
    }
    
    return NextResponse.json({ task });
  } catch (error) {
    console.error('Error fetching task:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Update a task
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }
    
    const taskId = params.id;
    const updateData = await request.json();
    
    await connectToDatabase();
    
    // Find the task
    const task = await Task.findById(taskId);
    
    if (!task) {
      return NextResponse.json(
        { message: 'Task not found' },
        { status: 404 }
      );
    }
    
    // Check if user has permission to update this task
    if (
      task.createdBy.toString() !== user._id.toString() &&
      task.assignedTo.toString() !== user._id.toString()
    ) {
      return NextResponse.json(
        { message: 'Not authorized to update this task' },
        { status: 403 }
      );
    }
    
    // Check if assignee is changing
    const isAssigneeChanging = 
      updateData.assignedTo && 
      updateData.assignedTo !== task.assignedTo.toString();
    
    // Check if status is changing
    const isStatusChanging = 
      updateData.status && 
      updateData.status !== task.status;
    
    // Update the task
    const updatedTask = await Task.findByIdAndUpdate(
      taskId,
      { $set: updateData },
      { new: true }
    )
      .populate('createdBy', 'name')
      .populate('assignedTo', 'name');
    
    // Create notifications based on changes
    if (isAssigneeChanging) {
      // Notify new assignee
      await Notification.create({
        recipient: updateData.assignedTo,
        sender: user._id,
        message: `${user.name} assigned you a task: ${task.title}`,
        taskId: task._id,
        isRead: false,
      });
    }
    
    if (isStatusChanging) {
      // Notify creator if not the same as the current user
      if (task.createdBy.toString() !== user._id.toString()) {
        await Notification.create({
          recipient: task.createdBy,
          sender: user._id,
          message: `${user.name} changed the status of task "${task.title}" to ${updateData.status}`,
          taskId: task._id,
          isRead: false,
        });
      }
      
      // Notify assignee if not the same as the current user
      if (
        task.assignedTo.toString() !== user._id.toString() &&
        task.assignedTo.toString() !== task.createdBy.toString()
      ) {
        await Notification.create({
          recipient: task.assignedTo,
          sender: user._id,
          message: `${user.name} changed the status of task "${task.title}" to ${updateData.status}`,
          taskId: task._id,
          isRead: false,
        });
      }
    }
    
    return NextResponse.json({ 
      message: 'Task updated successfully', 
      task: updatedTask 
    });
  } catch (error) {
    console.error('Error updating task:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Delete a task
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }
    
    const taskId = params.id;
    
    await connectToDatabase();
    
    // Find the task
    const task = await Task.findById(taskId);
    
    if (!task) {
      return NextResponse.json(
        { message: 'Task not found' },
        { status: 404 }
      );
    }
    
    // Only the creator can delete a task
    if (task.createdBy.toString() !== user._id.toString()) {
      return NextResponse.json(
        { message: 'Not authorized to delete this task' },
        { status: 403 }
      );
    }
    
    // Delete the task
    await Task.findByIdAndDelete(taskId);
    
    // Delete all notifications related to this task
    await Notification.deleteMany({ taskId });
    
    // Notify assignee if not the same as creator
    if (task.assignedTo.toString() !== user._id.toString()) {
      await Notification.create({
        recipient: task.assignedTo,
        sender: user._id,
        message: `${user.name} deleted the task: ${task.title}`,
        taskId: task._id,
        isRead: false,
      });
    }
    
    return NextResponse.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Error deleting task:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}