// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { Session } from '@auth/sveltekit';
import type { Role } from '@prisma/client';

declare global {
	namespace App {
		interface Error {
			message: string;
		}
		interface Locals {
			auth(): Promise<Session | null>;
			user: {
				id: string;
				email: string;
				name?: string | null;
				image?: string | null;
				role: Role;
			} | null;
		}
		interface PageData {
			session: Session | null;
		}
		// interface PageState {}
		// interface Platform {}
	}
}

// Extend the User type from @auth/sveltekit to include our custom role property
declare module '@auth/sveltekit' {
	interface User {
		role: Role;
	}
}

export {};
