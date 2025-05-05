import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Task from '@/models/Task';
import { getCurrentUser } from '@/lib/auth';
import Notification from '@/models/Notification';

// Get all tasks
export async function GET() {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }
    
    await connectToDatabase();
    
    // Get tasks either created by or assigned to the current user
    const tasks = await Task.find({
      $or: [
        { createdBy: user._id },
        { assignedTo: user._id }
      ]
    })
      .populate('createdBy', 'name')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 });
    
    return NextResponse.json({ tasks });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Create a new task
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }
    
    const { title, description, dueDate, status, priority, assignedTo } = await request.json();
    
    // Validate input
    if (!title || !description || !dueDate || !assignedTo) {
      return NextResponse.json(
        { message: 'Please provide all required fields' },
        { status: 400 }
      );
    }
    
    await connectToDatabase();
    
    // Create task
    const task = await Task.create({
      title,
      description,
      dueDate,
      status: status || 'pending',
      priority: priority || 'medium',
      createdBy: user._id,
      assignedTo,
    });
    
    const populatedTask = await Task.findById(task._id)
      .populate('createdBy', 'name')
      .populate('assignedTo', 'name');
    
    // Create notification for the assignee
    if (assignedTo !== user._id.toString()) {
      await Notification.create({
        recipient: assignedTo,
        sender: user._id,
        message: `${user.name} assigned you a new task: ${title}`,
        taskId: task._id,
        isRead: false,
      });
    }
    
    return NextResponse.json(
      { message: 'Task created successfully', task: populatedTask },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}