import { NextRequest, NextResponse } from 'next/server';
import admin from 'firebase-admin';

// Initialize Firebase Admin if not already initialized
let firebaseInitialized = false;

function initializeFirebase() {
  if (firebaseInitialized || admin.apps.length) {
    return true;
  }

  try {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (!projectId || !clientEmail || !privateKey) {
      console.warn('Firebase credentials not configured, skipping initialization');
      return false;
    }

    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
      databaseURL: process.env.FIREBASE_DATABASE_URL,
    });

    firebaseInitialized = true;
    return true;
  } catch (error) {
    console.error('Firebase admin initialization error:', error);
    return false;
  }
}

function getDatabase() {
  if (!initializeFirebase()) {
    throw new Error('Firebase not initialized');
  }
  return admin.database();
}

export async function GET(request: NextRequest) {
  try {
    const db = getDatabase();
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get('clientId') || 'default-client';
    const userId = searchParams.get('userId');
    const isAdmin = searchParams.get('isAdmin') === 'true';

    const ticketsRef = db.ref(`tickets/${clientId}`);
    const snapshot = await ticketsRef.once('value');

    if (!snapshot.exists()) {
      return NextResponse.json({ tickets: [] });
    }

    const allTickets = snapshot.val();
    let tickets = Object.values(allTickets);

    // Filter by user if not admin
    if (!isAdmin && userId) {
      tickets = tickets.filter((ticket: any) => ticket.userId === userId);
    }

    // Sort by updatedAt descending
    tickets.sort((a: any, b: any) => b.updatedAt - a.updatedAt);

    return NextResponse.json({ tickets });
  } catch (error) {
    console.error('Error fetching tickets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tickets' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = getDatabase();
    const body = await request.json();
    const { clientId = 'default-client', action, ...data } = body;

    const ticketsRef = db.ref(`tickets/${clientId}`);

    switch (action) {
      case 'create': {
        const { userId, userName, subject, message, priority, attachments } = data;

        const newTicketRef = ticketsRef.push();
        const ticketId = newTicketRef.key!;

        const messagesRef = newTicketRef.child('messages');
        const initialMessageRef = messagesRef.push();
        const messageId = initialMessageRef.key!;

        const initialMessage = {
          messageId,
          sender: 'user',
          text: message,
          timestamp: Date.now(),
          attachments: attachments || []
        };

        const ticket = {
          ticketId,
          userId,
          userName,
          subject,
          messages: {
            [messageId]: initialMessage
          },
          status: 'open',
          priority,
          createdAt: Date.now(),
          updatedAt: Date.now()
        };

        await newTicketRef.set(ticket);
        return NextResponse.json({ ticketId, success: true });
      }

      case 'addMessage': {
        const { ticketId, message, sender, attachments } = data;

        const messagesRef = ticketsRef.child(`${ticketId}/messages`);
        const newMessageRef = messagesRef.push();
        const messageId = newMessageRef.key!;

        const messageData = {
          messageId,
          sender,
          text: message,
          timestamp: Date.now(),
          attachments: attachments || []
        };

        await newMessageRef.set(messageData);
        await ticketsRef.child(`${ticketId}/updatedAt`).set(Date.now());

        return NextResponse.json({ success: true });
      }

      case 'updateStatus': {
        const { ticketId, status } = data;

        await ticketsRef.child(`${ticketId}/status`).set(status);
        await ticketsRef.child(`${ticketId}/updatedAt`).set(Date.now());

        return NextResponse.json({ success: true });
      }

      case 'updatePriority': {
        const { ticketId, priority } = data;

        await ticketsRef.child(`${ticketId}/priority`).set(priority);
        await ticketsRef.child(`${ticketId}/updatedAt`).set(Date.now());

        return NextResponse.json({ success: true });
      }

      case 'assignTicket': {
        const { ticketId, adminId } = data;

        await ticketsRef.child(`${ticketId}/assignedTo`).set(adminId);
        await ticketsRef.child(`${ticketId}/updatedAt`).set(Date.now());

        return NextResponse.json({ success: true });
      }

      case 'addInternalNotes': {
        const { ticketId, notes } = data;

        await ticketsRef.child(`${ticketId}/internalNotes`).set(notes);
        await ticketsRef.child(`${ticketId}/updatedAt`).set(Date.now());

        return NextResponse.json({ success: true });
      }

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error processing ticket request:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}
