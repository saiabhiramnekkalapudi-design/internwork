import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Notification from '@/models/Notification';
import { getCurrentUser } from '@/lib/auth';

// Mark notification as read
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
    
    const notificationId = params.id;
    
    await connectToDatabase();
    
    // Find the notification
    const notification = await Notification.findById(notificationId);
    
    if (!notification) {
      return NextResponse.json(
        { message: 'Notification not found' },
        { status: 404 }
      );
    }
    
    // Check if user has permission to update this notification
    if (notification.recipient.toString() !== user._id.toString()) {
      return NextResponse.json(
        { message: 'Not authorized to update this notification' },
        { status: 403 }
      );
    }
    
    // Mark as read
    await Notification.findByIdAndUpdate(
      notificationId,
      { isRead: true }
    );
    
    return NextResponse.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Error updating notification:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}