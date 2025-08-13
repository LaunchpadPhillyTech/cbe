<script lang="ts">
  import type { PageData } from './$types';
  
  let { data }: { data: PageData } = $props();
  
  let showCreateForm = $state(false);
  let editingResource = $state<any>(null);
  let isSubmitting = $state(false);
  
  // Form state
  let formData = $state({
    title: '',
    description: '',
    url: '',
    resourceType: 'ARTICLE',
    competencyCodes: [] as string[],
    difficulty: 'BEGINNER',
    estimatedMinutes: '',
    provider: ''
  });
  
  let selectedCompetencies = $state(new Set<string>());
  
  function resetForm() {
    formData = {
      title: '',
      description: '',
      url: '',
      resourceType: 'ARTICLE',
      competencyCodes: [],
      difficulty: 'BEGINNER',
      estimatedMinutes: '',
      provider: ''
    };
    selectedCompetencies = new Set();
    showCreateForm = false;
    editingResource = null;
  }
  
  function startEdit(resource: any) {
    editingResource = resource;
    formData = {
      title: resource.title,
      description: resource.description,
      url: resource.url,
      resourceType: resource.resourceType,
      competencyCodes: resource.competencyCodes,
      difficulty: resource.difficulty,
      estimatedMinutes: resource.estimatedMinutes?.toString() || '',
      provider: resource.provider || ''
    };
    selectedCompetencies = new Set(resource.competencyCodes);
    showCreateForm = true;
  }
  
  function toggleCompetency(code: string) {
    if (selectedCompetencies.has(code)) {
      selectedCompetencies.delete(code);
    } else {
      selectedCompetencies.add(code);
    }
    selectedCompetencies = new Set(selectedCompetencies);
    formData.competencyCodes = Array.from(selectedCompetencies);
  }
  
  async function saveResource() {
    if (!formData.title || !formData.url || !formData.description) {
      alert('Please fill in all required fields');
      return;
    }
    
    isSubmitting = true;
    
    try {
      const endpoint = editingResource 
        ? `/api/learning-resources/${editingResource.id}`
        : '/api/learning-resources';
      
      const method = editingResource ? 'PUT' : 'POST';
      
      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          estimatedMinutes: formData.estimatedMinutes ? parseInt(formData.estimatedMinutes) : null,
          competencyCodes: Array.from(selectedCompetencies)
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to save resource');
      }
      
      // Reload the page to show updated data
      window.location.reload();
      
    } catch (error) {
      console.error('Error saving resource:', error);
      alert('Failed to save resource. Please try again.');
    } finally {
      isSubmitting = false;
    }
  }
  
  async function deleteResource(resourceId: string) {
    if (!confirm('Are you sure you want to delete this learning resource?')) {
      return;
    }
    
    try {
      const response = await fetch(`/api/learning-resources/${resourceId}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete resource');
      }
      
      window.location.reload();
      
    } catch (error) {
      console.error('Error deleting resource:', error);
      alert('Failed to delete resource. Please try again.');
    }
  }
  
  function getResourceTypeIcon(type: string): string {
    switch (type) {
      case 'ARTICLE': return '📄';
      case 'VIDEO': return '🎥';
      case 'TUTORIAL': return '📚';
      case 'PRACTICE': return '⚡';
      case 'DOCUMENTATION': return '📋';
      case 'COURSE': return '🎓';
      case 'BOOK': return '📖';
      default: return '📄';
    }
  }
  
  function getDifficultyColor(difficulty: string): string {
    switch (difficulty) {
      case 'BEGINNER': return 'bg-green-100 text-green-800';
      case 'INTERMEDIATE': return 'bg-yellow-100 text-yellow-800';
      case 'ADVANCED': return 'bg-red-100 text-red-800';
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
          Learning Resources
        </h1>
        <p class="mt-1 text-sm text-gray-500">
          Manage learning resources and recommendations for students
        </p>
      </div>
      <div class="mt-4 flex md:ml-4 md:mt-0">
        <button 
          onclick={() => { resetForm(); showCreateForm = true; }}
          class="inline-flex items-center rounded-md bg-purple-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600"
        >
          <svg class="-ml-0.5 mr-1.5 h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
          </svg>
          Add Resource
        </button>
      </div>
    </div>
  </div>

  {#if showCreateForm}
    <!-- Create/Edit Form -->
    <div class="mb-8 bg-white shadow sm:rounded-lg">
      <div class="px-4 py-5 sm:p-6">
        <div class="mb-6 flex items-center justify-between">
          <h3 class="text-lg font-medium text-gray-900">
            {editingResource ? 'Edit Learning Resource' : 'Add New Learning Resource'}
          </h3>
          <button 
            onclick={resetForm}
            class="text-gray-400 hover:text-gray-600"
            aria-label="Close form"
          >
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <!-- Title -->
          <div class="sm:col-span-2">
            <label for="title" class="block text-sm font-medium text-gray-700">Title *</label>
            <input 
              type="text" 
              id="title"
              bind:value={formData.title}
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
              placeholder="Resource title"
            />
          </div>

          <!-- URL -->
          <div class="sm:col-span-2">
            <label for="url" class="block text-sm font-medium text-gray-700">URL *</label>
            <input 
              type="url" 
              id="url"
              bind:value={formData.url}
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
              placeholder="https://..."
            />
          </div>

          <!-- Description -->
          <div class="sm:col-span-2">
            <label for="description" class="block text-sm font-medium text-gray-700">Description *</label>
            <textarea 
              id="description"
              bind:value={formData.description}
              rows="3"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
              placeholder="Brief description of the learning resource"
            ></textarea>
          </div>

          <!-- Resource Type -->
          <div>
            <label for="resource-type" class="block text-sm font-medium text-gray-700">Resource Type</label>
            <select 
              id="resource-type"
              bind:value={formData.resourceType}
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
            >
              <option value="ARTICLE">Article</option>
              <option value="VIDEO">Video</option>
              <option value="TUTORIAL">Tutorial</option>
              <option value="PRACTICE">Practice</option>
              <option value="DOCUMENTATION">Documentation</option>
              <option value="COURSE">Course</option>
              <option value="BOOK">Book</option>
            </select>
          </div>

          <!-- Difficulty -->
          <div>
            <label for="difficulty" class="block text-sm font-medium text-gray-700">Difficulty</label>
            <select 
              id="difficulty"
              bind:value={formData.difficulty}
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
            >
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </select>
          </div>

          <!-- Provider -->
          <div>
            <label for="provider" class="block text-sm font-medium text-gray-700">Provider</label>
            <input 
              type="text" 
              id="provider"
              bind:value={formData.provider}
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
              placeholder="e.g., Khan Academy, MDN, W3Schools"
            />
          </div>

          <!-- Estimated Minutes -->
          <div>
            <label for="estimated-minutes" class="block text-sm font-medium text-gray-700">Estimated Minutes</label>
            <input 
              type="number" 
              id="estimated-minutes"
              bind:value={formData.estimatedMinutes}
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
              placeholder="30"
            />
          </div>

          <!-- Competencies -->
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Competencies ({selectedCompetencies.size} selected)
            </label>
            <div class="max-h-64 overflow-y-auto border border-gray-200 rounded-lg p-4">
              <div class="space-y-2">
                {#each data.competencies as competency}
                  <label class="flex items-center space-x-3 text-sm">
                    <input 
                      type="checkbox" 
                      checked={selectedCompetencies.has(competency.code)}
                      onchange={() => toggleCompetency(competency.code)}
                      class="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                    />
                    <span class="text-gray-900">{competency.title}</span>
                  </label>
                {/each}
              </div>
            </div>
          </div>
        </div>

        <!-- Form Actions -->
        <div class="mt-6 flex justify-end space-x-3">
          <button 
            onclick={resetForm}
            class="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button 
            onclick={saveResource}
            disabled={isSubmitting}
            class="rounded-md bg-purple-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {#if isSubmitting}
              Saving...
            {:else}
              {editingResource ? 'Update' : 'Create'} Resource
            {/if}
          </button>
        </div>
      </div>
    </div>
  {/if}

  <!-- Resources List -->
  <div class="bg-white shadow overflow-hidden sm:rounded-md">
    <div class="px-4 py-5 sm:p-6 border-b border-gray-200">
      <h3 class="text-lg font-medium text-gray-900">Learning Resources ({data.resources.length})</h3>
    </div>
    
    {#if data.resources.length === 0}
      <div class="text-center py-12">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
        <h3 class="mt-2 text-sm font-semibold text-gray-900">No resources yet</h3>
        <p class="mt-1 text-sm text-gray-500">Get started by adding your first learning resource.</p>
      </div>
    {:else}
      <ul role="list" class="divide-y divide-gray-200">
        {#each data.resources as resource}
          <li class="px-4 py-4 hover:bg-gray-50">
            <div class="flex items-center justify-between">
              <div class="min-w-0 flex-1">
                <div class="flex items-center space-x-3 mb-2">
                  <span class="text-2xl">{getResourceTypeIcon(resource.resourceType)}</span>
                  <h4 class="text-sm font-medium text-gray-900">{resource.title}</h4>
                  <span class="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium {getDifficultyColor(resource.difficulty)}">
                    {resource.difficulty.toLowerCase()}
                  </span>
                  {#if resource.provider}
                    <span class="text-xs text-gray-500">by {resource.provider}</span>
                  {/if}
                </div>
                
                <p class="text-sm text-gray-600 mb-2">{resource.description}</p>
                
                <div class="flex items-center space-x-4 text-xs text-gray-500 mb-2">
                  <span>👥 Used {resource.usageCount} times</span>
                  {#if resource.estimatedMinutes}
                    <span>⏱️ ~{resource.estimatedMinutes} min</span>
                  {/if}
                  <span>⭐ {resource.rating}/5.0</span>
                </div>
                
                <div class="flex flex-wrap gap-1">
                  {#each resource.competencyCodes as code}
                    <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-700">
                      {code}
                    </span>
                  {/each}
                </div>
              </div>
              
              <div class="flex items-center space-x-2">
                <a 
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-purple-600 hover:text-purple-900 text-sm font-medium"
                >
                  Visit
                </a>
                <button 
                  onclick={() => startEdit(resource)}
                  class="text-blue-600 hover:text-blue-900 text-sm font-medium"
                >
                  Edit
                </button>
                <button 
                  onclick={() => deleteResource(resource.id)}
                  class="text-red-600 hover:text-red-900 text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</div>