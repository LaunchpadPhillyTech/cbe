<script lang="ts">
  import type { PageData } from './$types';
  
  let { data }: { data: PageData } = $props();
  
  let expandedDomains = $state(new Set<string>());
  let expandedCompetencies = $state(new Set<string>());
  
  function toggleDomain(domainId: string) {
    if (expandedDomains.has(domainId)) {
      expandedDomains.delete(domainId);
    } else {
      expandedDomains.add(domainId);
    }
    // Force reactivity by creating a new Set
    expandedDomains = new Set(expandedDomains);
  }
  
  function toggleCompetency(competencyId: string) {
    if (expandedCompetencies.has(competencyId)) {
      expandedCompetencies.delete(competencyId);
    } else {
      expandedCompetencies.add(competencyId);
    }
    // Force reactivity by creating a new Set
    expandedCompetencies = new Set(expandedCompetencies);
  }
  
  function getSkillLevelBadgeColor(level: number) {
    switch (level) {
      case 1: return 'bg-green-100 text-green-800';
      case 2: return 'bg-yellow-100 text-yellow-800';
      case 3: return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
</script>

<div class="px-4 py-6 sm:px-0">
  <!-- Header -->
  <div class="mb-8">
    <div class="md:flex md:items-center md:justify-between">
      <div class="min-w-0 flex-1">
        <h1 class="text-3xl font-bold leading-7 text-gray-900 sm:truncate sm:text-4xl sm:tracking-tight">
          Competency Framework
        </h1>
        <p class="mt-1 text-sm text-gray-500">
          Manage and explore your competency-based education framework
        </p>
      </div>
    </div>
  </div>

  <!-- Stats Overview -->
  <div class="mb-8">
    <dl class="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-4">
      <div class="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
        <dt class="truncate text-sm font-medium text-gray-500">Domains</dt>
        <dd class="mt-1 text-3xl font-semibold tracking-tight text-gray-900">{data.stats.totalDomains}</dd>
      </div>
      <div class="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
        <dt class="truncate text-sm font-medium text-gray-500">Competencies</dt>
        <dd class="mt-1 text-3xl font-semibold tracking-tight text-gray-900">{data.stats.totalCompetencies}</dd>
      </div>
      <div class="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
        <dt class="truncate text-sm font-medium text-gray-500">Skills</dt>
        <dd class="mt-1 text-3xl font-semibold tracking-tight text-gray-900">{data.stats.totalSkills}</dd>
      </div>
      <div class="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
        <dt class="truncate text-sm font-medium text-gray-500">Linked Assignments</dt>
        <dd class="mt-1 text-3xl font-semibold tracking-tight text-gray-900">{data.stats.totalAssignments}</dd>
      </div>
    </dl>
  </div>

  <!-- Competency Framework -->
  <div class="bg-white shadow overflow-hidden sm:rounded-md">
    <ul role="list" class="divide-y divide-gray-200">
      {#each data.domains as domain}
        <li>
          <div class="px-4 py-4 flex items-center justify-between">
            <div class="flex items-center min-w-0 flex-1">
              <button
                onclick={() => toggleDomain(domain.id)}
                class="flex items-center space-x-3 text-left w-full hover:bg-gray-50 p-2 rounded-md transition-colors"
              >
                <div class="flex-shrink-0">
                  {#if expandedDomains.has(domain.id)}
                    <svg class="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
                    </svg>
                  {:else}
                    <svg class="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd" />
                    </svg>
                  {/if}
                </div>
                <div class="min-w-0 flex-1">
                  <div class="flex items-center space-x-3">
                    <span class="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-sm font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                      {domain.code}
                    </span>
                    <p class="text-lg font-semibold text-gray-900">{domain.title}</p>
                  </div>
                  <p class="text-sm text-gray-500 mt-1">{domain.description}</p>
                  <div class="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                    <span>{domain.competencies.length} competencies</span>
                    <span>•</span>
                    <span>{domain.competencies.reduce((acc, comp) => acc + comp.skills.length, 0)} skills</span>
                  </div>
                </div>
              </button>
            </div>
          </div>
          
          {#if expandedDomains.has(domain.id)}
            <div class="border-l-4 border-blue-200 ml-8 pl-4 pb-4">
              {#each domain.competencies as competency}
                <div class="mb-4">
                  <div class="flex items-center justify-between">
                    <button
                      onclick={() => toggleCompetency(competency.id)}
                      class="flex items-center space-x-3 text-left w-full hover:bg-gray-50 p-2 rounded-md transition-colors"
                    >
                      <div class="flex-shrink-0">
                        {#if expandedCompetencies.has(competency.id)}
                          <svg class="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
                          </svg>
                        {:else}
                          <svg class="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd" />
                          </svg>
                        {/if}
                      </div>
                      <div class="min-w-0 flex-1">
                        <div class="flex items-center space-x-3">
                          <span class="inline-flex items-center rounded-md bg-purple-50 px-2 py-1 text-xs font-medium text-purple-700 ring-1 ring-inset ring-purple-700/10">
                            {competency.code}
                          </span>
                          <p class="text-base font-medium text-gray-900">{competency.title}</p>
                        </div>
                        <p class="text-sm text-gray-600 mt-1">{competency.description}</p>
                        <div class="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                          <span>{competency.skills.length} skills</span>
                          {#if competency._count.assignments > 0}
                            <span>•</span>
                            <span>{competency._count.assignments} assignments</span>
                          {/if}
                        </div>
                      </div>
                    </button>
                  </div>
                  
                  {#if expandedCompetencies.has(competency.id)}
                    <div class="border-l-4 border-purple-200 ml-6 pl-4 mt-2">
                      <div class="space-y-3">
                        {#each competency.skills as skill}
                          <div class="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                            <div class="min-w-0 flex-1">
                              <div class="flex items-center space-x-3 mb-2">
                                <span class="inline-flex items-center rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700 ring-1 ring-inset ring-gray-700/10">
                                  {skill.code}
                                </span>
                                <span class="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium {getSkillLevelBadgeColor(skill.level)}">
                                  Level {skill.level}
                                </span>
                                <h4 class="text-sm font-semibold text-gray-900">{skill.title}</h4>
                              </div>
                              <p class="text-sm text-gray-700 mb-2"><strong>Indicator:</strong> {skill.indicator}</p>
                              <p class="text-sm text-gray-700"><strong>Assessment:</strong> {skill.assessment}</p>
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
        </li>
      {/each}
    </ul>
  </div>

  {#if data.domains.length === 0}
    <div class="text-center py-12">
      <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
      <h3 class="mt-2 text-sm font-semibold text-gray-900">No competency domains</h3>
      <p class="mt-1 text-sm text-gray-500">Contact your administrator to set up competency domains for your courses.</p>
    </div>
  {/if}
</div>