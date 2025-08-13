<script lang="ts">
  import type { PageData } from './$types';
  
  let { data }: { data: PageData } = $props();
  
  // Type assertion for domains property
  type DataWithDomains = PageData & {
    domains?: Array<{
      id: string;
      code: string;
      title: string;
      description: string;
      competencies: Array<{
        id: string;
        code: string;
        title: string;
        description: string;
        skills: Array<{
          level: number;
        }>;
        length: number;
      }>;
    }>;
  };
  
  const typedData = data as DataWithDomains;
  
  // State for expandable competency preview
  let showCompetencyPreview = $state(false);
  let expandedDomains = $state(new Set<string>());
  
  function toggleDomain(domainId: string) {
    if (expandedDomains.has(domainId)) {
      expandedDomains.delete(domainId);
    } else {
      expandedDomains.add(domainId);
    }
    // Force reactivity by creating a new Set
    expandedDomains = new Set(expandedDomains);
  }
</script>

<div class="px-4 py-6 sm:px-0">
  <div class="border-4 border-dashed border-gray-200 rounded-lg p-8">
    <h1 class="text-2xl font-bold text-gray-900 mb-6">Instructor Dashboard</h1>
    
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <!-- Course Management -->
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
                <dt class="text-sm font-medium text-gray-500 truncate">Courses</dt>
                <dd class="text-lg font-medium text-gray-900">Manage your courses</dd>
              </dl>
            </div>
          </div>
          <div class="mt-4">
            <a href="/instructor/courses" class="text-blue-600 hover:text-blue-500">
              View all courses →
            </a>
          </div>
        </div>
      </div>
      
      <!-- Competency Framework -->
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
                <dt class="text-sm font-medium text-gray-500 truncate">Competencies</dt>
                <dd class="text-lg font-medium text-gray-900">
                  {typedData.domains?.length ?? 0} domains, 
                  {typedData.domains?.reduce((acc: number, domain) => acc + domain.competencies.length, 0) ?? 0} competencies
                </dd>
              </dl>
            </div>
          </div>
          <div class="mt-4">
            <a href="/instructor/competencies" class="text-purple-600 hover:text-purple-500">
              Manage framework →
            </a>
          </div>
        </div>
      </div>
      
      <!-- Assignment Creation -->
      <div class="bg-white overflow-hidden shadow rounded-lg">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg class="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Assignment Creation</dt>
                <dd class="text-lg font-medium text-gray-900">Create AI-powered assessments</dd>
              </dl>
            </div>
          </div>
          <div class="mt-4">
            <a href="/instructor/assignments" class="text-green-600 hover:text-green-500">
              Create assignments →
            </a>
          </div>
        </div>
      </div>
      
      <!-- Grading & Feedback -->
      <div class="bg-white overflow-hidden shadow rounded-lg">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg class="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Grading & Feedback</dt>
                <dd class="text-lg font-medium text-gray-900">Grade submissions & provide feedback</dd>
              </dl>
            </div>
          </div>
          <div class="mt-4">
            <a href="/instructor/grading" class="text-yellow-600 hover:text-yellow-500">
              Grade submissions →
            </a>
          </div>
        </div>
      </div>
      
      <!-- Student Analytics -->
      <div class="bg-white overflow-hidden shadow rounded-lg">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg class="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Analytics</dt>
                <dd class="text-lg font-medium text-gray-900">Student progress tracking</dd>
              </dl>
            </div>
          </div>
          <div class="mt-4">
            <a href="/instructor/analytics" class="text-indigo-600 hover:text-indigo-500">
              View analytics →
            </a>
          </div>
        </div>
      </div>
      
      <!-- Attendance -->
      <div class="bg-white overflow-hidden shadow rounded-lg">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg class="h-6 w-6 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Attendance</dt>
                <dd class="text-lg font-medium text-gray-900">Track student attendance</dd>
              </dl>
            </div>
          </div>
          <div class="mt-4">
            <a href="/instructor/attendance" class="text-teal-600 hover:text-teal-500">
              Manage attendance →
            </a>
          </div>
        </div>
      </div>
      
      <!-- Learning Resources -->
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
                <dt class="text-sm font-medium text-gray-500 truncate">Learning Resources</dt>
                <dd class="text-lg font-medium text-gray-900">Manage study materials</dd>
              </dl>
            </div>
          </div>
          <div class="mt-4">
            <a href="/instructor/learning-resources" class="text-orange-600 hover:text-orange-500">
              Manage resources →
            </a>
          </div>
        </div>
      </div>

      <!-- Settings -->
      <div class="bg-white overflow-hidden shadow rounded-lg">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg class="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Settings</dt>
                <dd class="text-lg font-medium text-gray-900">Account preferences</dd>
              </dl>
            </div>
          </div>
          <div class="mt-4">
            <a href="/instructor/settings" class="text-gray-600 hover:text-gray-500">
              Manage settings →
            </a>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Expandable Competency Preview -->
    {#if typedData.domains && typedData.domains.length > 0}
    <div class="mt-8 bg-white shadow overflow-hidden sm:rounded-md">
      <div class="px-4 py-5 sm:p-6">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-medium text-gray-900">Competency Framework Preview</h3>
          <button
            onclick={() => showCompetencyPreview = !showCompetencyPreview}
            class="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
          >
            {showCompetencyPreview ? 'Hide' : 'Show'} Details
            <svg class="ml-2 -mr-0.5 h-4 w-4 transition-transform {showCompetencyPreview ? 'rotate-180' : ''}" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
            </svg>
          </button>
        </div>
        
        {#if showCompetencyPreview}
          <div class="mt-4 space-y-4">
            {#each typedData.domains as domain}
              <div class="border border-gray-200 rounded-lg">
                <div class="px-4 py-3 bg-gray-50 flex items-center justify-between">
                  <div class="flex items-center space-x-3">
                    <span class="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-sm font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                      {domain.code}
                    </span>
                    <h4 class="text-base font-medium text-gray-900">{domain.title}</h4>
                  </div>
                  <button
                    onclick={() => toggleDomain(domain.id)}
                    class="text-gray-400 hover:text-gray-600"
                    aria-label="Toggle {domain.title} competencies"
                  >
                    <svg class="h-5 w-5 transition-transform {expandedDomains.has(domain.id) ? 'rotate-180' : ''}" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
                    </svg>
                  </button>
                </div>
                
                {#if expandedDomains.has(domain.id)}
                  <div class="px-4 py-3 space-y-3">
                    <p class="text-sm text-gray-600">{domain.description}</p>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {#each domain.competencies as competency}
                        <div class="bg-gray-50 rounded-lg p-3">
                          <div class="flex items-start justify-between">
                            <div class="min-w-0 flex-1">
                              <div class="flex items-center space-x-2 mb-1">
                                <span class="inline-flex items-center rounded-md bg-purple-50 px-2 py-1 text-xs font-medium text-purple-700 ring-1 ring-inset ring-purple-700/10">
                                  {competency.code}
                                </span>
                              </div>
                              <h5 class="text-sm font-medium text-gray-900 mb-1">{competency.title}</h5>
                              <p class="text-xs text-gray-600">{competency.description}</p>
                              <div class="mt-2 flex items-center space-x-3 text-xs text-gray-500">
                                <span>{competency.skills.length} skills</span>
                                <span>•</span>
                                <span>Levels: {Math.min(...competency.skills.map(s => s.level))}-{Math.max(...competency.skills.map(s => s.level))}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      {/each}
                    </div>
                  </div>
                {/if}
              </div>
            {/each}
          </div>
        {/if}
      </div>
    </div>
    {/if}
    
    <div class="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
          </svg>
        </div>
        <div class="ml-3">
          <h3 class="text-sm font-medium text-blue-800">
            Getting Started
          </h3>
          <div class="mt-2 text-sm text-blue-700">
            <p>
              Welcome to the CBE Platform! Start by creating your first course and exploring the competency framework. 
              You can use AI tools to generate new competencies based on topics you provide.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>