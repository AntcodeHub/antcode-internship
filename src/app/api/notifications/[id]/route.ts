import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';

// PATCH - Mark notification as read or update it
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { read } = body;

    const { id } = await params;
    const notificationRef = adminDb.collection('notifications').doc(id);

    // Check if notification exists
    const docSnap = await notificationRef.get();
    if (!docSnap.exists) {
      return NextResponse.json({ message: 'Notification not found' }, { status: 404 });
    }

    await notificationRef.update({
      read: read !== undefined ? read : true,
    });

    return NextResponse.json({ message: 'Notification updated successfully' });
  } catch (error) {
    console.error('Error updating notification:', error);
    return NextResponse.json({ message: 'Error updating notification' }, { status: 500 });
  }
}

// DELETE - Delete a notification
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const notificationRef = adminDb.collection('notifications').doc(id);
    await notificationRef.update({ read: true });

    return NextResponse.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Error deleting notification:', error);
    return NextResponse.json({ message: 'Error deleting notification' }, { status: 500 });
  }
}
