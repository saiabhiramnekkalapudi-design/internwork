import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Task from '@/models/Task';
import { getCurrentUser } from '@/lib/auth';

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
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Get overdue tasks that are assigned to the current user
    const tasks = await Task.find({
      assignedTo: user._id,
      dueDate: { $lt: today },
      status: { $ne: 'completed' }
    })
      .populate('createdBy', 'name')
      .populate('assignedTo', 'name')
      .sort({ dueDate: 1 });
    
    return NextResponse.json({ tasks });
  } catch (error) {
    console.error('Error fetching overdue tasks:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}