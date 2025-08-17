<script lang="ts">
  import type { PageData, ActionData } from './$types';
  import { enhance } from '$app/forms';
  import { AdminModal } from '$lib/components/admin/index.js';
  
  let { data, form }: { data: PageData; form: ActionData } = $props();
  
  let selectedCategory = $state('all');
  let searchQuery = $state('');
  let showAddModal = $state(false);
  let showDeleteConfirm = $state(false);
  let configToDelete = $state<any>(null);
  let showResetConfirm = $state(false);

  // Group configurations by category
  let configsByCategory = $derived.by(() => {
    const filtered = data.configurations.filter(config => {
      const matchesCategory = selectedCategory === 'all' || config.category === selectedCategory;
      const matchesSearch = !searchQuery || 
        config.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
        config.description?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    return filtered.reduce((acc, config) => {
      if (!acc[config.category]) {
        acc[config.category] = [];
      }
      acc[config.category].push(config);
      return acc;
    }, {} as Record<string, typeof data.configurations>);
  });

  let categories = $derived.by(() => {
    const cats = [...new Set(data.configurations.map(c => c.category))].sort();
    return cats;
  });

  function getCategoryDisplayName(category: string): string {
    const names: Record<string, string> = {
      'auth': 'Authentication',
      'email': 'Email & Notifications',
      'assignment': 'Assignments',
      'branding': 'Platform Branding',
      'security': 'Security',
      'features': 'Feature Toggles'
    };
    return names[category] || category.charAt(0).toUpperCase() + category.slice(1);
  }

  function getCategoryIcon(category: string): string {
    const icons: Record<string, string> = {
      'auth': '🔐',
      'email': '📧',
      'assignment': '📝',
      'branding': '🎨',
      'security': '🛡️',
      'features': '⚡'
    };
    return icons[category] || '⚙️';
  }

  function getCategoryColor(category: string): string {
    const colors: Record<string, string> = {
      'auth': 'border-blue-200 bg-blue-50',
      'email': 'border-green-200 bg-green-50',
      'assignment': 'border-yellow-200 bg-yellow-50',
      'branding': 'border-purple-200 bg-purple-50',
      'security': 'border-red-200 bg-red-50',
      'features': 'border-gray-200 bg-gray-50'
    };
    return colors[category] || 'border-gray-200 bg-gray-50';
  }

  function formatValue(value: any): string {
    if (typeof value === 'boolean') {
      return value ? 'Enabled' : 'Disabled';
    }
    if (typeof value === 'number') {
      return value.toString();
    }
    return value || 'Not set';
  }

  function getInputType(value: any): string {
    if (typeof value === 'boolean') return 'checkbox';
    if (typeof value === 'number') return 'number';
    return 'text';
  }

  function confirmDelete(config: any) {
    configToDelete = config;
    showDeleteConfirm = true;
  }

  function closeDeleteConfirm() {
    showDeleteConfirm = false;
    configToDelete = null;
  }

  function confirmReset() {
    showResetConfirm = true;
  }

  function closeResetConfirm() {
    showResetConfirm = false;
  }
</script>

<div class="px-4 py-6 sm:px-0">
  <!-- Header -->
  <div class="mb-8">
    <div class="md:flex md:items-center md:justify-between">
      <div class="min-w-0 flex-1">
        <h1 class="text-3xl font-bold leading-7 text-gray-900 sm:truncate sm:text-4xl sm:tracking-tight">
          System Configuration
        </h1>
        <p class="mt-1 text-sm text-gray-500">
          Manage platform-wide settings and configurations
        </p>
      </div>
      <div class="mt-4 flex md:mt-0 md:ml-4 space-x-3">
        <button
          onclick={() => showAddModal = true}
          class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Add Configuration
        </button>
        <button
          onclick={confirmReset}
          class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Reset to Defaults
        </button>
      </div>
    </div>
  </div>

  <!-- Success/Error Messages -->
  {#if form?.success}
    <div class="mb-4 bg-green-50 border border-green-200 rounded-md p-4">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div class="ml-3">
          <p class="text-sm font-medium text-green-800">
            {form.message}
          </p>
        </div>
      </div>
    </div>
  {/if}

  {#if form?.error || data.error}
    <div class="mb-4 bg-red-50 border border-red-200 rounded-md p-4">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <div class="ml-3">
          <p class="text-sm font-medium text-red-800">
            {form?.error || data.error}
          </p>
        </div>
      </div>
    </div>
  {/if}

  <!-- Filters -->
  <div class="mb-6 flex flex-col sm:flex-row gap-4">
    <!-- Category Filter -->
    <div class="flex-1">
      <label for="category" class="block text-sm font-medium text-gray-700 mb-1">Category</label>
      <select
        id="category"
        bind:value={selectedCategory}
        class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
      >
        <option value="all">All Categories</option>
        {#each categories as category}
          <option value={category}>{getCategoryDisplayName(category)}</option>
        {/each}
      </select>
    </div>
    
    <!-- Search -->
    <div class="flex-1">
      <label for="search" class="block text-sm font-medium text-gray-700 mb-1">Search</label>
      <div class="relative">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          id="search"
          bind:value={searchQuery}
          placeholder="Search configurations..."
          class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        />
      </div>
    </div>
  </div>

  <!-- Configuration Categories -->
  <div class="space-y-6">
    {#each Object.entries(configsByCategory) as [category, configs]}
      <div class="border rounded-lg {getCategoryColor(category)}">
        <div class="px-4 py-3 border-b border-current border-opacity-20">
          <h3 class="text-lg font-medium text-gray-900 flex items-center">
            <span class="mr-2">{getCategoryIcon(category)}</span>
            {getCategoryDisplayName(category)}
            <span class="ml-2 text-sm font-normal text-gray-500">({configs.length} settings)</span>
          </h3>
        </div>
        
        <div class="p-4">
          <div class="space-y-4">
            {#each configs as config}
              <div class="bg-white rounded-lg border border-gray-200 p-4">
                <form method="POST" action="?/updateConfiguration" use:enhance class="space-y-4">
                  <input type="hidden" name="configId" value={config.id} />
                  
                  <div class="flex items-start justify-between">
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center space-x-2 mb-2">
                        <h4 class="text-sm font-medium text-gray-900">{config.key}</h4>
                        {#if config.isPublic}
                          <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                            Public
                          </span>
                        {/if}
                      </div>
                      {#if config.description}
                        <p class="text-sm text-gray-500 mb-3">{config.description}</p>
                      {/if}
                      
                      <div class="flex items-center space-x-3">
                        {#if getInputType(config.value) === 'checkbox'}
                          <label class="flex items-center">
                            <input
                              type="hidden"
                              name="value"
                              value={!config.value}
                            />
                            <input
                              type="checkbox"
                              checked={config.value}
                              onchange={(e) => {
                                const form = e.currentTarget.closest('form');
                                const hiddenInput = form?.querySelector('input[name="value"]') as HTMLInputElement;
                                if (hiddenInput) {
                                  hiddenInput.value = e.currentTarget.checked.toString();
                                  form?.requestSubmit();
                                }
                              }}
                              class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                            <span class="ml-2 text-sm text-gray-700">
                              {config.value ? 'Enabled' : 'Disabled'}
                            </span>
                          </label>
                        {:else}
                          <div class="flex items-center space-x-2">
                            <input
                              type={getInputType(config.value)}
                              name="value"
                              value={config.value}
                              class="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            />
                            <button
                              type="submit"
                              class="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                              Update
                            </button>
                          </div>
                        {/if}
                      </div>
                    </div>
                    
                    <div class="ml-4">
                      <button
                        type="button"
                        onclick={() => confirmDelete(config)}
                        class="text-red-600 hover:text-red-900 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            {/each}
          </div>
        </div>
      </div>
    {/each}
  </div>

  {#if Object.keys(configsByCategory).length === 0}
    <div class="text-center py-12">
      <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
      <h3 class="mt-2 text-sm font-medium text-gray-900">No configurations found</h3>
      <p class="mt-1 text-sm text-gray-500">
        {searchQuery ? 'Try adjusting your search terms.' : 'No configurations match the selected category.'}
      </p>
    </div>
  {/if}
</div>

<!-- Add Configuration Modal -->
{#snippet addConfigurationContent()}
  <form method="POST" action="?/addConfiguration" use:enhance class="space-y-4">
    <div>
      <label for="key" class="block text-sm font-medium text-gray-700">Key</label>
      <input
        type="text"
        id="key"
        name="key"
        required
        placeholder="e.g., feature.new_dashboard"
        class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
      />
    </div>

    <div>
      <label for="category" class="block text-sm font-medium text-gray-700">Category</label>
      <select
        id="category"
        name="category"
        required
        class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
      >
        <option value="">Select category</option>
        <option value="auth">Authentication</option>
        <option value="email">Email & Notifications</option>
        <option value="assignment">Assignments</option>
        <option value="branding">Platform Branding</option>
        <option value="security">Security</option>
        <option value="features">Feature Toggles</option>
      </select>
    </div>

    <div>
      <label for="value" class="block text-sm font-medium text-gray-700">Value</label>
      <input
        type="text"
        id="value"
        name="value"
        required
        placeholder="e.g., true, 42, 'hello world'"
        class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
      />
      <p class="mt-1 text-xs text-gray-500">Enter 'true'/'false' for boolean, numbers for numeric values, or text for strings</p>
    </div>

    <div>
      <label for="description" class="block text-sm font-medium text-gray-700">Description</label>
      <textarea
        id="description"
        name="description"
        rows="3"
        placeholder="Optional description of what this setting controls"
        class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
      ></textarea>
    </div>

    <div class="flex items-center">
      <input
        type="checkbox"
        id="isPublic"
        name="isPublic"
        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
      />
      <label for="isPublic" class="ml-2 block text-sm text-gray-900">
        Public setting (visible to non-admin users)
      </label>
    </div>

    <div class="flex items-center justify-end space-x-3 pt-4">
      <button
        type="button"
        onclick={() => showAddModal = false}
        class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Cancel
      </button>
      <button
        type="submit"
        class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Add Configuration
      </button>
    </div>
  </form>
{/snippet}

<AdminModal
  isOpen={showAddModal}
  title="Add Configuration"
  size="md"
  onClose={() => showAddModal = false}
  children={addConfigurationContent}
/>

<!-- Delete Confirmation Modal -->
{#snippet deleteConfigurationContent()}
  {#if configToDelete}
    <form method="POST" action="?/deleteConfiguration" use:enhance>
      <input type="hidden" name="configId" value={configToDelete.id} />
      
      <div class="mb-4">
        <p class="text-sm text-gray-900">
          Are you sure you want to delete the configuration <strong>{configToDelete.key}</strong>? 
          This action cannot be undone.
        </p>
      </div>

      <div class="flex items-center justify-end space-x-3">
        <button
          type="button"
          onclick={closeDeleteConfirm}
          class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
        >
          Delete Configuration
        </button>
      </div>
    </form>
  {/if}
{/snippet}

{#if configToDelete}
  <AdminModal
    isOpen={showDeleteConfirm}
    title="Delete Configuration"
    size="sm"
    onClose={closeDeleteConfirm}
    children={deleteConfigurationContent}
  />
{/if}

<!-- Reset Confirmation Modal -->
{#snippet resetConfigurationContent()}
  <form method="POST" action="?/resetToDefaults" use:enhance>
    <div class="mb-4">
      <p class="text-sm text-gray-900">
        Are you sure you want to reset all configurations to their default values? 
        This will delete all custom configurations and restore the platform defaults. 
        This action cannot be undone.
      </p>
    </div>

    <div class="flex items-center justify-end space-x-3">
      <button
        type="button"
        onclick={closeResetConfirm}
        class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Cancel
      </button>
      <button
        type="submit"
        class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
      >
        Reset to Defaults
      </button>
    </div>
  </form>
{/snippet}

<AdminModal
  isOpen={showResetConfirm}
  title="Reset to Defaults"
  size="sm"
  onClose={closeResetConfirm}
  children={resetConfigurationContent}
/>