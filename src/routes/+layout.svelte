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
							<div class="flex items-center space-x-3">
								{#if user.image}
									<img class="h-8 w-8 rounded-full" src={user.image} alt={user.name || user.email} />
								{:else}
									<div class="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
										<svg class="h-5 w-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
											<path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" />
										</svg>
									</div>
								{/if}
								<div class="flex flex-col">
									<span class="text-sm font-medium text-gray-900">
										{user.name || user.email}
									</span>
									<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
										{user.role}
									</span>
								</div>
							</div>
							<div class="border-l border-gray-200 pl-4">
								<button
									onclick={() => signOut({ callbackUrl: '/' })}
									class="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
									title="Sign out of your account"
								>
									<svg class="-ml-0.5 mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
									</svg>
									Sign Out
								</button>
							</div>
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
