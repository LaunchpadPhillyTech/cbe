import { writable, derived } from 'svelte/store';
import type { Session } from '@auth/sveltekit';

export const sessionStore = writable<Session | null>(null);

export const userStore = derived(sessionStore, ($session) => $session?.user || null);

export const isAuthenticated = derived(sessionStore, ($session) => !!$session);

export const userRole = derived(userStore, ($user) => $user?.role || null);

export const isAdmin = derived(userRole, ($role) => $role === 'ADMIN');

export const isInstructor = derived(userRole, ($role) => $role === 'INSTRUCTOR' || $role === 'ADMIN');

export const isStudent = derived(userRole, ($role) => $role === 'STUDENT');