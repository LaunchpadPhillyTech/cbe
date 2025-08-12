import { handle as authHandle } from './lib/server/auth.js';
import { sequence } from '@sveltejs/kit/hooks';
import type { Handle } from '@sveltejs/kit';
import { redirect } from '@sveltejs/kit';

// Role-based authorization middleware
const authorizationHandle: Handle = async ({ event, resolve }) => {
  // Get session from locals (will be set by authHandle)
  const session = await event.locals.auth?.();
  
  // Add user info to locals for easy access in routes
  event.locals.user = (session?.user && session.user.id && session.user.email) 
    ? {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
        image: session.user.image,
        role: session.user.role
      }
    : null;
  
  // Protect admin and instructor routes
  if (event.url.pathname.startsWith('/admin')) {
    if (!session?.user || session.user.role !== 'ADMIN') {
      redirect(302, '/auth/signin');
    }
  }
  
  if (event.url.pathname.startsWith('/instructor')) {
    if (!session?.user || !['ADMIN', 'INSTRUCTOR'].includes(session.user.role)) {
      redirect(302, '/auth/signin');
    }
  }
  
  if (event.url.pathname.startsWith('/student')) {
    if (!session?.user) {
      redirect(302, '/auth/signin');
    }
  }
  
  return resolve(event);
};

export const handle = sequence(authHandle, authorizationHandle);