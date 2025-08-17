<script lang="ts">
  import type { PageData } from './$types';
  
  let { data }: { data: PageData } = $props();

  let selectedDomain = $state('all');
  let viewMode = $state('competencies'); // 'competencies' | 'skills'

  function getSkillLevelLabel(level: number) {
    switch (level) {
      case 3: return 'Advanced';
      case 2: return 'Proficient';
      case 1: return 'Developing';
      default: return 'Not Demonstrated';
    }
  }

  function getSkillLevelColor(level: number) {
    switch (level) {
      case 3: return 'bg-green-100 text-green-800';
      case 2: return 'bg-blue-100 text-blue-800';
      case 1: return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  function getProgressColor(percentage: number) {
    if (percentage >= 90) return 'bg-green-500';
    if (percentage >= 70) return 'bg-blue-500';
    if (percentage >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  }

  function getScoreColor(score: number) {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-blue-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  }

  function formatDate(date: string | Date) {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  const filteredDomains = $derived(selectedDomain === 'all' 
    ? data.domains 
    : data.domains.filter(d => d.domain.id === selectedDomain));
</script>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <div class="bg-white shadow-sm border-b">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="py-6">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Competency Progress</h1>
            <p class="text-sm text-gray-600 mt-1">
              Track your skill development and learning progress
            </p>
          </div>
          <div class="flex items-center space-x-4">
            <!-- View Mode Toggle -->
            <div class="bg-gray-100 p-1 rounded-lg">
              <button
                onclick={() => viewMode = 'competencies'}
                class="px-3 py-1 text-sm font-medium rounded-md {viewMode === 'competencies' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}"
              >
                Competencies
              </button>
              <button
                onclick={() => viewMode = 'skills'}
                class="px-3 py-1 text-sm font-medium rounded-md {viewMode === 'skills' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}"
              >
                Skills
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Overall Statistics -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div class="bg-white rounded-lg shadow-sm border p-6 text-center">
        <p class="text-3xl font-bold text-blue-600">{data.stats.totalDomains}</p>
        <p class="text-sm text-gray-600">Domains</p>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6 text-center">
        <p class="text-3xl font-bold text-purple-600">{data.stats.totalCompetencies}</p>
        <p class="text-sm text-gray-600">Competencies</p>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6 text-center">
        <p class="text-3xl font-bold {getScoreColor(data.stats.overallAverageScore)}">
          {Math.round(data.stats.overallAverageScore)}%
        </p>
        <p class="text-sm text-gray-600">Average Score</p>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6 text-center">
        <p class="text-3xl font-bold text-green-600">
          {Math.round(data.stats.completionRate)}%
        </p>
        <p class="text-sm text-gray-600">Completion Rate</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-lg shadow-sm border p-6 mb-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div class="flex items-center space-x-4">
          <!-- Domain Filter -->
          <div>
            <label for="domain-filter" class="block text-sm font-medium text-gray-700 mb-1">Domain</label>
            <select
              id="domain-filter"
              bind:value={selectedDomain}
              class="block rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm"
            >
              <option value="all">All Domains</option>
              {#each data.domains as domainData}
                <option value={domainData.domain.id}>
                  {domainData.domain.code} - {domainData.domain.title}
                </option>
              {/each}
            </select>
          </div>
        </div>

        <div class="text-sm text-gray-600">
          Showing {filteredDomains.length} domain{filteredDomains.length !== 1 ? 's' : ''}
        </div>
      </div>
    </div>

    <!-- Domain Progress -->
    {#if filteredDomains.length === 0}
      <div class="text-center py-12 bg-white rounded-lg shadow-sm border">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">No competency data available</h3>
        <p class="mt-1 text-sm text-gray-500">Complete assignments to start tracking your progress.</p>
      </div>
    {:else}
      <div class="space-y-8">
        {#each filteredDomains as domainData}
          <div class="bg-white rounded-lg shadow-sm border p-6">
            <!-- Domain Header -->
            <div class="flex items-start justify-between mb-6">
              <div>
                <h2 class="text-xl font-semibold text-gray-900">{domainData.domain.title}</h2>
                <p class="text-sm text-gray-600 font-medium">{domainData.domain.code}</p>
                {#if domainData.domain.description}
                  <p class="text-sm text-gray-700 mt-2">{domainData.domain.description}</p>
                {/if}
              </div>
              <div class="text-right">
                <div class="text-2xl font-bold {getScoreColor(domainData.progress.averageScore)}">
                  {Math.round(domainData.progress.averageScore)}%
                </div>
                <div class="text-xs text-gray-600">Domain Average</div>
              </div>
            </div>

            <!-- Domain Progress Bar -->
            <div class="mb-6">
              <div class="flex justify-between text-sm text-gray-600 mb-2">
                <span>Progress</span>
                <span>{Math.round(domainData.progress.completionRate)}% complete</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-3">
                <div class="{getProgressColor(domainData.progress.completionRate)} h-3 rounded-full" 
                     style="width: {domainData.progress.completionRate}%"></div>
              </div>
            </div>

            <!-- Domain Stats -->
            <div class="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
              <div class="text-center">
                <p class="text-lg font-semibold text-gray-900">{domainData.competencies.length}</p>
                <p class="text-xs text-gray-600">Competencies</p>
              </div>
              <div class="text-center">
                <p class="text-lg font-semibold text-blue-600">
                  {domainData.progress.completedAssignments}/{domainData.progress.totalAssignments}
                </p>
                <p class="text-xs text-gray-600">Assignments</p>
              </div>
              <div class="text-center">
                <p class="text-lg font-semibold {getScoreColor(domainData.progress.averageScore)}">
                  {Math.round(domainData.progress.averageScore)}%
                </p>
                <p class="text-xs text-gray-600">Avg Score</p>
              </div>
            </div>

            <!-- Competencies -->
            {#if viewMode === 'competencies'}
              <div class="space-y-4">
                <h3 class="text-lg font-medium text-gray-900">Competencies</h3>
                
                {#if domainData.competencies.length === 0}
                  <p class="text-sm text-gray-500">No competencies defined for this domain.</p>
                {:else}
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {#each domainData.competencies as competencyData}
                      <div class="border border-gray-200 rounded-lg p-4">
                        <div class="flex items-start justify-between mb-3">
                          <div>
                            <h4 class="text-sm font-semibold text-gray-900">{competencyData.competency.title}</h4>
                            <p class="text-xs text-gray-600 font-medium">{competencyData.competency.code}</p>
                          </div>
                          <div class="text-right">
                            <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium {getSkillLevelColor(competencyData.skillLevel)}">
                              {getSkillLevelLabel(competencyData.skillLevel)}
                            </span>
                          </div>
                        </div>

                        {#if competencyData.competency.description}
                          <p class="text-xs text-gray-700 mb-3 line-clamp-2">{competencyData.competency.description}</p>
                        {/if}

                        <div class="grid grid-cols-2 gap-3 mb-3 text-xs">
                          <div class="text-center">
                            <p class="font-semibold text-gray-900">{competencyData.completedAssignments}/{competencyData.totalAssignments}</p>
                            <p class="text-gray-600">Assignments</p>
                          </div>
                          <div class="text-center">
                            <p class="font-semibold {getScoreColor(competencyData.averageScore)}">
                              {competencyData.averageScore > 0 ? Math.round(competencyData.averageScore) + '%' : 'N/A'}
                            </p>
                            <p class="text-gray-600">Avg Score</p>
                          </div>
                        </div>

                        <!-- Skills Preview -->
                        {#if competencyData.skillProgress.length > 0}
                          <div class="pt-3 border-t">
                            <div class="flex items-center justify-between mb-2">
                              <span class="text-xs font-medium text-gray-700">Skills ({competencyData.skillProgress.length})</span>
                            </div>
                            <div class="space-y-1">
                              {#each competencyData.skillProgress.slice(0, 3) as skillData}
                                <div class="flex items-center justify-between text-xs">
                                  <span class="text-gray-600 truncate">{skillData.skill.title}</span>
                                  <span class="text-gray-500">
                                    {skillData.completedAssignments}/{skillData.totalAssignments}
                                  </span>
                                </div>
                              {/each}
                              {#if competencyData.skillProgress.length > 3}
                                <p class="text-xs text-gray-500 italic">+{competencyData.skillProgress.length - 3} more skills</p>
                              {/if}
                            </div>
                          </div>
                        {/if}
                      </div>
                    {/each}
                  </div>
                {/if}
              </div>

            {:else}
              <!-- Skills View -->
              <div class="space-y-4">
                <h3 class="text-lg font-medium text-gray-900">Skills</h3>
                
                {#each domainData.competencies as competencyData}
                  {#if competencyData.skillProgress.length > 0}
                    <div class="border-l-4 border-blue-400 pl-4">
                      <h4 class="text-sm font-medium text-gray-900 mb-2">
                        {competencyData.competency.code}: {competencyData.competency.title}
                      </h4>
                      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {#each competencyData.skillProgress as skillData}
                          <div class="bg-gray-50 rounded-lg p-3">
                            <div class="flex items-start justify-between mb-2">
                              <div>
                                <h5 class="text-sm font-medium text-gray-900">{skillData.skill.title}</h5>
                                <p class="text-xs text-gray-600">{skillData.skill.code}</p>
                              </div>
                            </div>

                            <div class="grid grid-cols-2 gap-2 text-xs mb-2">
                              <div class="text-center">
                                <p class="font-semibold text-gray-900">{skillData.completedAssignments}/{skillData.totalAssignments}</p>
                                <p class="text-gray-600">Assignments</p>
                              </div>
                              <div class="text-center">
                                <p class="font-semibold {getScoreColor(skillData.averageScore)}">
                                  {skillData.averageScore > 0 ? Math.round(skillData.averageScore) + '%' : 'N/A'}
                                </p>
                                <p class="text-gray-600">Score</p>
                              </div>
                            </div>

                            {#if skillData.averageScore > 0}
                              <div class="w-full bg-gray-200 rounded-full h-1">
                                <div class="{getProgressColor(skillData.averageScore)} h-1 rounded-full" 
                                     style="width: {skillData.averageScore}%"></div>
                              </div>
                            {/if}
                          </div>
                        {/each}
                      </div>
                    </div>
                  {/if}
                {/each}
              </div>
            {/if}
          </div>
        {/each}
      </div>
    {/if}

    <!-- Learning Recommendations -->
    {#if data.stats.totalAssignments > 0}
      <div class="mt-8 bg-white rounded-lg shadow-sm border p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Learning Recommendations</h2>
        
        <div class="space-y-4">
          <!-- Areas for Improvement -->
          {#if data.domains.some(d => d.progress.averageScore < 70 && d.progress.completedAssignments > 0)}
            {@const lowPerformingDomains = data.domains.filter(d => d.progress.averageScore < 70 && d.progress.completedAssignments > 0)}
            <div class="border-l-4 border-yellow-400 pl-4">
              <h3 class="text-sm font-medium text-yellow-800 mb-2">Areas for Improvement</h3>
              <ul class="text-sm text-gray-700 space-y-1">
                {#each lowPerformingDomains.slice(0, 3) as domain}
                  <li>• Focus on <strong>{domain.domain.title}</strong> (current: {Math.round(domain.progress.averageScore)}%)</li>
                {/each}
              </ul>
            </div>
          {/if}

          <!-- Strengths -->
          {#if data.domains.some(d => d.progress.averageScore >= 85 && d.progress.completedAssignments > 0)}
            {@const strongDomains = data.domains.filter(d => d.progress.averageScore >= 85 && d.progress.completedAssignments > 0)}
            <div class="border-l-4 border-green-400 pl-4">
              <h3 class="text-sm font-medium text-green-800 mb-2">Your Strengths</h3>
              <ul class="text-sm text-gray-700 space-y-1">
                {#each strongDomains.slice(0, 3) as domain}
                  <li>• Strong performance in <strong>{domain.domain.title}</strong> ({Math.round(domain.progress.averageScore)}%)</li>
                {/each}
              </ul>
            </div>
          {/if}

          <!-- Next Steps -->
          <div class="border-l-4 border-blue-400 pl-4">
            <h3 class="text-sm font-medium text-blue-800 mb-2">Next Steps</h3>
            <ul class="text-sm text-gray-700 space-y-1">
              <li>• Complete remaining assignments to improve your competency scores</li>
              <li>• Focus on domains with lower performance for balanced growth</li>
              <li>• Review feedback from graded assignments to identify improvement areas</li>
            </ul>
          </div>
        </div>
      </div>
    {/if}
  </div>
</div>