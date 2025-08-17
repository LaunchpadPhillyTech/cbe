<script lang="ts">
  import type { PageData } from './$types';
  import LearningResources from '$lib/components/LearningResources.svelte';
  
  let { data }: { data: PageData } = $props();
  
  const session = $derived(data.session);
  const user = $derived(session?.user);
</script>

{#if user}
  <div class="px-4 py-6 sm:px-0">
    <div class="border-4 border-dashed border-gray-200 rounded-lg p-8">
      <div class="text-center">
        <h1 class="text-3xl font-bold text-gray-900 mb-4">
          Welcome to CBE Platform, {user.name || user.email}!
        </h1>
        <p class="text-lg text-gray-600 mb-8">
          Your competency-based education platform
        </p>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {#if user.role === 'INSTRUCTOR' || user.role === 'ADMIN'}
            <div class="bg-white overflow-hidden shadow rounded-lg">
              <div class="p-5">
                <div class="flex items-center">
                  <div class="flex-shrink-0">
                    <svg class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <div class="ml-5 w-0 flex-1">
                    <dl>
                      <dt class="text-sm font-medium text-gray-500 truncate">
                        Course Management
                      </dt>
                      <dd class="text-lg font-medium text-gray-900">
                        Create and manage courses
                      </dd>
                    </dl>
                  </div>
                </div>
                <div class="mt-4">
                  <a href="/instructor" class="text-blue-600 hover:text-blue-500">
                    Go to Dashboard →
                  </a>
                </div>
              </div>
            </div>
          {/if}
          
          {#if user.role === 'STUDENT'}
            <div class="bg-white overflow-hidden shadow rounded-lg">
              <div class="p-5">
                <div class="flex items-center">
                  <div class="flex-shrink-0">
                    <svg class="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div class="ml-5 w-0 flex-1">
                    <dl>
                      <dt class="text-sm font-medium text-gray-500 truncate">
                        My Learning
                      </dt>
                      <dd class="text-lg font-medium text-gray-900">
                        Track your progress
                      </dd>
                    </dl>
                  </div>
                </div>
                <div class="mt-4">
                  <a href="/student" class="text-green-600 hover:text-green-500">
                    View Courses →
                  </a>
                </div>
              </div>
            </div>
          {/if}
          
          {#if user.role === 'INSTRUCTOR' || user.role === 'ADMIN'}
            <div class="bg-white overflow-hidden shadow rounded-lg">
              <div class="p-5">
                <div class="flex items-center">
                  <div class="flex-shrink-0">
                    <svg class="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <div class="ml-5 w-0 flex-1">
                    <dl>
                      <dt class="text-sm font-medium text-gray-500 truncate">
                        Competencies
                      </dt>
                      <dd class="text-lg font-medium text-gray-900">
                        Explore framework
                      </dd>
                    </dl>
                  </div>
                </div>
                <div class="mt-4">
                  <a href="/instructor/competencies" class="text-purple-600 hover:text-purple-500">
                    Browse →
                  </a>
                </div>
              </div>
            </div>
          {/if}
          
          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <svg class="h-6 w-6 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">
                      Learning Resources
                    </dt>
                    <dd class="text-lg font-medium text-gray-900">
                      Study materials
                    </dd>
                  </dl>
                </div>
              </div>
              <div class="mt-4">
                <a href="/learning-resources" class="text-orange-600 hover:text-orange-500">
                  Browse resources →
                </a>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Featured Learning Resources -->
        {#if data.learningResources && data.learningResources.length > 0}
          <div class="mt-12">
            <h2 class="text-xl font-bold text-gray-900 mb-6 text-center">Featured Learning Resources</h2>
            <LearningResources 
              resources={data.learningResources} 
              title=""
              showFilters={false}
              maxItems={6}
              userRole={user?.role}
            />
          </div>
        {/if}
      </div>
    </div>
  </div>
{:else}
  <div class="px-4 py-6 sm:px-0">
    <div class="text-center">
      <h1 class="text-4xl font-bold text-gray-900 mb-4">
        Welcome to CBE Platform
      </h1>
      <p class="text-xl text-gray-600 mb-8">
        A competency-based education platform powered by AI
      </p>
      <a 
        href="/auth/signin" 
        class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
      >
        Sign In to Get Started
      </a>
    </div>
  </div>
{/if}
