<script lang="ts">
	import { signOut } from '@auth/sveltekit/client';
	import type { LayoutData } from './$types';
	import '../app.css';

	let { children, data }: { children: any; data: LayoutData } = $props();
	
	const session = $derived(data.session);
	const user = $derived(session?.user || null);
</script>

<svelte:head>
	<title>Competency Based Education Platform</title>
	<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
</svelte:head>

<div class="min-h-screen bg-gray-50">
	{#if user}
		<nav class="bg-white shadow" aria-label="Main navigation">
			<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div class="flex justify-between h-16">
					<div class="flex items-center">
						<a href="/" class="text-xl font-bold text-gray-900">
							CBE Platform
						</a>
						<div class="ml-10 flex items-baseline space-x-4">
							{#if user && (user.role === 'INSTRUCTOR' || user.role === 'ADMIN')}
								<a href="/instructor" class="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium">
									Instructor Dashboard
								</a>
							{/if}
							{#if user && user.role === 'STUDENT'}
								<a href="/student" class="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium">
									My Courses
								</a>
							{/if}
							{#if user && user.role === 'ADMIN'}
								<a href="/admin" class="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium">
									Admin
								</a>
							{/if}
						</div>
					</div>
					
					<div class="flex items-center space-x-4">
						{#if user}
							<span class="text-sm text-gray-700">
								{user.name || user.email}
							</span>
							<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
								{user.role}
							</span>
							<button
								onclick={() => signOut()}
								class="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-medium"
							>
								Sign Out
							</button>
						{/if}
					</div>
				</div>
			</div>
		</nav>
	{/if}
	
	<main class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
		{@render children()}
	</main>
</div>
