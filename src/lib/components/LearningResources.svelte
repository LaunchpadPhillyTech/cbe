<script lang="ts">
  interface LearningResource {
    id: string;
    title: string;
    description: string;
    url: string;
    resourceType: 'ARTICLE' | 'VIDEO' | 'TUTORIAL' | 'PRACTICE' | 'DOCUMENTATION' | 'COURSE' | 'BOOK';
    competencyCodes: string[];
    difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
    estimatedMinutes: number | null;
    provider: string | null;
    rating: number;
    usageCount: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  }

  interface Props {
    resources: LearningResource[];
    title?: string;
    showFilters?: boolean;
    maxItems?: number;
    userRole?: 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';
  }

  let { 
    resources, 
    title = "Learning Resources", 
    showFilters = true, 
    maxItems,
    userRole = 'STUDENT'
  }: Props = $props();

  // Filter states
  let selectedDifficulty = $state<string>('');
  let selectedResourceType = $state<string>('');
  let selectedProvider = $state<string>('');
  let searchQuery = $state<string>('');

  // Derived computed values
  let filteredResources = $derived.by(() => {
    let filtered = resources.filter(resource => resource.isActive);

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(resource => 
        resource.title.toLowerCase().includes(query) ||
        resource.description.toLowerCase().includes(query) ||
        resource.provider?.toLowerCase().includes(query) ||
        resource.competencyCodes.some(code => code.toLowerCase().includes(query))
      );
    }

    // Apply difficulty filter
    if (selectedDifficulty) {
      filtered = filtered.filter(resource => resource.difficulty === selectedDifficulty);
    }

    // Apply resource type filter
    if (selectedResourceType) {
      filtered = filtered.filter(resource => resource.resourceType === selectedResourceType);
    }

    // Apply provider filter
    if (selectedProvider) {
      filtered = filtered.filter(resource => resource.provider === selectedProvider);
    }

    // Sort by rating and usage count
    filtered.sort((a, b) => {
      const ratingDiff = b.rating - a.rating;
      if (Math.abs(ratingDiff) < 0.1) {
        return b.usageCount - a.usageCount;
      }
      return ratingDiff;
    });

    // Apply max items limit
    if (maxItems && maxItems > 0) {
      filtered = filtered.slice(0, maxItems);
    }

    return filtered;
  });

  let uniqueProviders = $derived.by(() => {
    const providers = resources
      .map(r => r.provider)
      .filter((p): p is string => p !== null && p !== undefined);
    return [...new Set(providers)].sort();
  });

  function getResourceTypeIcon(type: string) {
    switch (type) {
      case 'VIDEO': return '🎥';
      case 'ARTICLE': return '📄';
      case 'TUTORIAL': return '📖';
      case 'COURSE': return '🎓';
      case 'DOCUMENTATION': return '📚';
      case 'PRACTICE': return '💻';
      case 'BOOK': return '📕';
      default: return '📄';
    }
  }

  function getDifficultyColor(difficulty: string) {
    switch (difficulty) {
      case 'BEGINNER': return 'bg-green-100 text-green-800 ring-green-600/20';
      case 'INTERMEDIATE': return 'bg-yellow-100 text-yellow-800 ring-yellow-600/20';
      case 'ADVANCED': return 'bg-red-100 text-red-800 ring-red-600/20';
      default: return 'bg-gray-100 text-gray-800 ring-gray-600/20';
    }
  }

  function formatDuration(minutes: number | null) {
    if (!minutes) return 'Duration not specified';
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (remainingMinutes === 0) return `${hours}h`;
    return `${hours}h ${remainingMinutes}m`;
  }

  function renderStars(rating: number) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    return '★'.repeat(fullStars) + (hasHalfStar ? '☆' : '') + '☆'.repeat(emptyStars);
  }

  function clearFilters() {
    selectedDifficulty = '';
    selectedResourceType = '';
    selectedProvider = '';
    searchQuery = '';
  }

  function handleResourceClick(resource: LearningResource) {
    // Track usage if needed
    // This could be an API call to increment usage count
    window.open(resource.url, '_blank');
  }
</script>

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
          <dd class="text-lg font-medium text-gray-900">{title}</dd>
        </dl>
      </div>
    </div>

    {#if showFilters}
      <!-- Filters -->
      <div class="mt-6 border-t pt-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <!-- Search -->
          <div>
            <label for="search" class="block text-xs font-medium text-gray-700 mb-1">Search</label>
            <input
              type="text"
              id="search"
              bind:value={searchQuery}
              placeholder="Search resources..."
              class="w-full text-sm rounded-md border-gray-300 shadow-sm focus:ring-orange-500 focus:border-orange-500"
            />
          </div>

          <!-- Difficulty -->
          <div>
            <label for="difficulty" class="block text-xs font-medium text-gray-700 mb-1">Difficulty</label>
            <select
              id="difficulty"
              bind:value={selectedDifficulty}
              class="w-full text-sm rounded-md border-gray-300 shadow-sm focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="">All Levels</option>
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </select>
          </div>

          <!-- Resource Type -->
          <div>
            <label for="resourceType" class="block text-xs font-medium text-gray-700 mb-1">Type</label>
            <select
              id="resourceType"
              bind:value={selectedResourceType}
              class="w-full text-sm rounded-md border-gray-300 shadow-sm focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="">All Types</option>
              <option value="COURSE">Course</option>
              <option value="VIDEO">Video</option>
              <option value="ARTICLE">Article</option>
              <option value="TUTORIAL">Tutorial</option>
              <option value="DOCUMENTATION">Documentation</option>
              <option value="PRACTICE">Practice</option>
              <option value="BOOK">Book</option>
            </select>
          </div>

          <!-- Provider -->
          <div>
            <label for="provider" class="block text-xs font-medium text-gray-700 mb-1">Provider</label>
            <select
              id="provider"
              bind:value={selectedProvider}
              class="w-full text-sm rounded-md border-gray-300 shadow-sm focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="">All Providers</option>
              {#each uniqueProviders as provider}
                <option value={provider}>{provider}</option>
              {/each}
            </select>
          </div>
        </div>

        {#if searchQuery || selectedDifficulty || selectedResourceType || selectedProvider}
          <div class="mt-3 flex items-center justify-between">
            <span class="text-xs text-gray-500">
              Showing {filteredResources.length} of {resources.length} resources
            </span>
            <button
              onclick={clearFilters}
              class="text-xs text-orange-600 hover:text-orange-500"
            >
              Clear filters
            </button>
          </div>
        {/if}
      </div>
    {/if}

    <!-- Resources List -->
    <div class="mt-6 space-y-3">
      {#if filteredResources.length === 0}
        <div class="text-center py-8">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No resources found</h3>
          <p class="mt-1 text-sm text-gray-500">
            {showFilters ? 'Try adjusting your filters or search terms.' : 'No learning resources are currently available.'}
          </p>
        </div>
      {:else}
        {#each filteredResources as resource}
          <div 
            class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer" 
            role="button" 
            tabindex="0"
            onclick={() => handleResourceClick(resource)}
            onkeydown={(e) => e.key === 'Enter' || e.key === ' ' ? handleResourceClick(resource) : null}
          >
            <div class="flex items-start justify-between">
              <div class="flex-1 min-w-0">
                <div class="flex items-center space-x-2 mb-2">
                  <span class="text-lg">{getResourceTypeIcon(resource.resourceType)}</span>
                  <h4 class="text-sm font-medium text-gray-900 truncate">{resource.title}</h4>
                  <span class="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset {getDifficultyColor(resource.difficulty)}">
                    {resource.difficulty.toLowerCase()}
                  </span>
                </div>
                
                <p class="text-xs text-gray-600 mb-2 line-clamp-2">{resource.description}</p>
                
                <div class="flex items-center space-x-4 text-xs text-gray-500">
                  {#if resource.provider}
                    <span>📚 {resource.provider}</span>
                  {/if}
                  <span>⏱️ {formatDuration(resource.estimatedMinutes)}</span>
                  <span>👥 {resource.usageCount} used</span>
                  {#if resource.competencyCodes.length > 0}
                    <span>🎯 {resource.competencyCodes.length} competencies</span>
                  {/if}
                </div>
              </div>
              
              <div class="flex flex-col items-end ml-4">
                <div class="flex items-center text-xs text-yellow-600 mb-1">
                  <span class="mr-1">{renderStars(resource.rating)}</span>
                  <span>({resource.rating.toFixed(1)})</span>
                </div>
                <svg class="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </div>
            </div>
            
            {#if resource.competencyCodes.length > 0}
              <div class="mt-3 pt-3 border-t border-gray-100">
                <div class="flex flex-wrap gap-1">
                  {#each resource.competencyCodes.slice(0, 3) as code}
                    <span class="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                      {code}
                    </span>
                  {/each}
                  {#if resource.competencyCodes.length > 3}
                    <span class="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10">
                      +{resource.competencyCodes.length - 3} more
                    </span>
                  {/if}
                </div>
              </div>
            {/if}
          </div>
        {/each}
      {/if}
    </div>

    {#if !showFilters && userRole === 'INSTRUCTOR'}
      <div class="mt-4 pt-4 border-t">
        <a href="/instructor/learning-resources" class="text-orange-600 hover:text-orange-500 text-sm">
          Manage all resources →
        </a>
      </div>
    {:else if !showFilters}
      <div class="mt-4 pt-4 border-t">
        <a href="/learning-resources" class="text-orange-600 hover:text-orange-500 text-sm">
          View all resources →
        </a>
      </div>
    {/if}
  </div>
</div>