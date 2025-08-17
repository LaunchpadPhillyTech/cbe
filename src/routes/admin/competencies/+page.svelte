<script lang="ts">
  import type { PageData, ActionData } from './$types';
  import { enhance } from '$app/forms';
  import { AdminStats } from '$lib/components/admin/index.js';
  import Modal from '$lib/components/Modal.svelte';
  
  let { data, form }: { data: PageData; form: ActionData } = $props();
  
  let expandedDomains = $state(new Set<string>());
  let expandedCompetencies = $state(new Set<string>());
  let showDomainModal = $state(false);
  let showCompetencyModal = $state(false);
  let showSkillModal = $state(false);
  let showDeleteConfirm = $state(false);
  let showExportModal = $state(false);
  
  let editingDomain = $state<any>(null);
  let editingCompetency = $state<any>(null);
  let editingSkill = $state<any>(null);
  let entityToDelete = $state<any>(null);
  let selectedDomainForCompetency = $state<string>('');
  let selectedCompetencyForSkill = $state<string>('');

  // Statistics for the dashboard
  let frameworkStats = $derived([
    {
      label: 'Domains',
      value: data.statistics.totalDomains,
      icon: '🏛️',
      color: 'blue' as const
    },
    {
      label: 'Competencies',
      value: data.statistics.totalCompetencies,
      icon: '🎯',
      color: 'purple' as const
    },
    {
      label: 'Skills',
      value: data.statistics.totalSkills,
      icon: '⚡',
      color: 'green' as const
    },
    {
      label: 'In Use',
      value: `${data.statistics.usagePercentage}%`,
      icon: '📊',
      color: 'yellow' as const,
      change: data.statistics.competenciesWithAssignments > 0 ? {
        value: data.statistics.usagePercentage,
        type: 'increase' as const,
        period: 'of competencies have assignments'
      } : undefined
    }
  ]);

  function toggleDomain(domainId: string) {
    if (expandedDomains.has(domainId)) {
      expandedDomains.delete(domainId);
    } else {
      expandedDomains.add(domainId);
    }
    expandedDomains = new Set(expandedDomains);
  }

  function toggleCompetency(competencyId: string) {
    if (expandedCompetencies.has(competencyId)) {
      expandedCompetencies.delete(competencyId);
    } else {
      expandedCompetencies.add(competencyId);
    }
    expandedCompetencies = new Set(expandedCompetencies);
  }

  function openDomainModal(domain: any = null) {
    editingDomain = domain;
    showDomainModal = true;
  }

  function openCompetencyModal(domainId: string, competency: any = null) {
    selectedDomainForCompetency = domainId;
    editingCompetency = competency;
    showCompetencyModal = true;
  }

  function openSkillModal(competencyId: string, skill: any = null) {
    selectedCompetencyForSkill = competencyId;
    editingSkill = skill;
    showSkillModal = true;
  }

  function confirmDelete(entityType: string, entity: any) {
    entityToDelete = { type: entityType, data: entity };
    showDeleteConfirm = true;
  }

  function closeModals() {
    showDomainModal = false;
    showCompetencyModal = false;
    showSkillModal = false;
    showDeleteConfirm = false;
    showExportModal = false;
    editingDomain = null;
    editingCompetency = null;
    editingSkill = null;
    entityToDelete = null;
    selectedDomainForCompetency = '';
    selectedCompetencyForSkill = '';
  }

  function getSkillLevelBadgeColor(level: number): string {
    switch (level) {
      case 1: return 'bg-green-100 text-green-800 ring-green-600/20';
      case 2: return 'bg-yellow-100 text-yellow-800 ring-yellow-600/20';
      case 3: return 'bg-red-100 text-red-800 ring-red-600/20';
      default: return 'bg-gray-100 text-gray-800 ring-gray-600/20';
    }
  }

  function exportFramework() {
    showExportModal = true;
  }

  function downloadFramework() {
    if (form?.export) {
      const blob = new Blob([form.export], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `competency-framework-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  }
</script>

<div class="px-4 py-6 sm:px-0">
  <!-- Header -->
  <div class="mb-8">
    <div class="md:flex md:items-center md:justify-between">
      <div class="min-w-0 flex-1">
        <h1 class="text-3xl font-bold leading-7 text-gray-900 sm:truncate sm:text-4xl sm:tracking-tight">
          Global Competency Framework
        </h1>
        <p class="mt-1 text-sm text-gray-500">
          Manage the hierarchical competency framework for the entire platform
        </p>
      </div>
      <div class="mt-4 flex md:mt-0 md:ml-4 space-x-3">
        <button
          onclick={exportFramework}
          class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Export Framework
        </button>
        <button
          onclick={() => openDomainModal()}
          class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Add Domain
        </button>
      </div>
    </div>
  </div>

  <!-- Statistics -->
  <div class="mb-8">
    <AdminStats stats={frameworkStats} columns={4} />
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
    
    {#if form.export}
      <div class="mb-4 bg-blue-50 border border-blue-200 rounded-md p-4">
        <div class="flex items-center justify-between">
          <div class="flex">
            <div class="flex-shrink-0">
              <svg class="h-5 w-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div class="ml-3">
              <p class="text-sm font-medium text-blue-800">
                Framework exported successfully. Click to download the JSON file.
              </p>
            </div>
          </div>
          <button
            onclick={downloadFramework}
            class="ml-3 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Download
          </button>
        </div>
      </div>
    {/if}
  {/if}

  {#if form?.error}
    <div class="mb-4 bg-red-50 border border-red-200 rounded-md p-4">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <div class="ml-3">
          <p class="text-sm font-medium text-red-800">
            {form.error}
          </p>
        </div>
      </div>
    </div>
  {/if}

  <!-- Competency Framework Tree -->
  <div class="space-y-4">
    {#each data.domains as domain}
      <div class="bg-white shadow rounded-lg border border-gray-200">
        <!-- Domain Header -->
        <div class="px-4 py-3 border-b border-gray-200 bg-gray-50">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <button
                onclick={() => toggleDomain(domain.id)}
                class="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600"
              >
                <svg class="h-5 w-5 transform {expandedDomains.has(domain.id) ? 'rotate-90' : ''}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <div>
                <h3 class="text-lg font-medium text-gray-900">
                  {domain.code}: {domain.title}
                </h3>
                <p class="text-sm text-gray-500">{domain.description}</p>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <span class="text-sm text-gray-500">
                {domain.competencies.length} competencies
              </span>
              <button
                onclick={() => openCompetencyModal(domain.id)}
                class="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200"
              >
                Add Competency
              </button>
              <button
                onclick={() => openDomainModal(domain)}
                class="text-blue-600 hover:text-blue-900 text-sm"
              >
                Edit
              </button>
              <button
                onclick={() => confirmDelete('domain', domain)}
                class="text-red-600 hover:text-red-900 text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>

        <!-- Competencies -->
        {#if expandedDomains.has(domain.id)}
          <div class="p-4">
            {#if domain.competencies.length === 0}
              <p class="text-sm text-gray-500 italic">No competencies defined yet.</p>
            {:else}
              <div class="space-y-3">
                {#each domain.competencies as competency}
                  <div class="border border-gray-200 rounded-lg">
                    <!-- Competency Header -->
                    <div class="px-4 py-3 bg-blue-50 border-b border-blue-200">
                      <div class="flex items-center justify-between">
                        <div class="flex items-center space-x-3">
                          <button
                            onclick={() => toggleCompetency(competency.id)}
                            class="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600"
                          >
                            <svg class="h-4 w-4 transform {expandedCompetencies.has(competency.id) ? 'rotate-90' : ''}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                            </svg>
                          </button>
                          <div>
                            <h4 class="text-base font-medium text-gray-900">
                              {competency.code}: {competency.title}
                            </h4>
                            <p class="text-sm text-gray-600">{competency.description}</p>
                          </div>
                        </div>
                        <div class="flex items-center space-x-2">
                          <span class="text-xs text-gray-500">
                            {competency.skills.length} skills
                          </span>
                          {#if competency.assignmentCount > 0}
                            <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                              {competency.assignmentCount} assignments
                            </span>
                          {/if}
                          <button
                            onclick={() => openSkillModal(competency.id)}
                            class="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200"
                          >
                            Add Skill
                          </button>
                          <button
                            onclick={() => openCompetencyModal(domain.id, competency)}
                            class="text-blue-600 hover:text-blue-900 text-xs"
                          >
                            Edit
                          </button>
                          <button
                            onclick={() => confirmDelete('competency', competency)}
                            class="text-red-600 hover:text-red-900 text-xs"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>

                    <!-- Skills -->
                    {#if expandedCompetencies.has(competency.id)}
                      <div class="p-4">
                        {#if competency.skills.length === 0}
                          <p class="text-sm text-gray-500 italic">No skills defined yet.</p>
                        {:else}
                          <div class="space-y-2">
                            {#each competency.skills as skill}
                              <div class="bg-gray-50 rounded-lg p-3 border border-gray-200">
                                <div class="flex items-start justify-between">
                                  <div class="flex-1">
                                    <div class="flex items-center space-x-2 mb-2">
                                      <h5 class="text-sm font-medium text-gray-900">
                                        {skill.code}: {skill.title}
                                      </h5>
                                      <span class="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset {getSkillLevelBadgeColor(skill.level)}">
                                        Level {skill.level}
                                      </span>
                                    </div>
                                    <div class="text-xs text-gray-600 space-y-1">
                                      <p><strong>Indicator:</strong> {skill.indicator}</p>
                                      <p><strong>Assessment:</strong> {skill.assessment}</p>
                                    </div>
                                  </div>
                                  <div class="flex items-center space-x-2 ml-4">
                                    <button
                                      onclick={() => openSkillModal(competency.id, skill)}
                                      class="text-blue-600 hover:text-blue-900 text-xs"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      onclick={() => confirmDelete('skill', skill)}
                                      class="text-red-600 hover:text-red-900 text-xs"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </div>
                              </div>
                            {/each}
                          </div>
                        {/if}
                      </div>
                    {/if}
                  </div>
                {/each}
              </div>
            {/if}
          </div>
        {/if}
      </div>
    {/each}

    {#if data.domains.length === 0}
      <div class="text-center py-12">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">No domains found</h3>
        <p class="mt-1 text-sm text-gray-500">
          Get started by creating your first competency domain.
        </p>
        <div class="mt-6">
          <button
            onclick={() => openDomainModal()}
            class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Add Domain
          </button>
        </div>
      </div>
    {/if}
  </div>
</div>

<!-- Domain Modal -->
{#snippet domainModalContent()}
  <form method="POST" action={editingDomain ? '?/updateDomain' : '?/createDomain'} use:enhance>
    {#if editingDomain}
      <input type="hidden" name="domainId" value={editingDomain.id} />
    {/if}
    
    <div class="space-y-4">
      {#if !editingDomain}
        <div>
          <label for="code" class="block text-sm font-medium text-gray-700">Code</label>
          <input
            type="text"
            id="code"
            name="code"
            required
            placeholder="e.g., TS.1"
            value={editingDomain?.code || ''}
            disabled={!!editingDomain}
            class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:bg-gray-100"
          />
        </div>
      {/if}

      <div>
        <label for="title" class="block text-sm font-medium text-gray-700">Title</label>
        <input
          type="text"
          id="title"
          name="title"
          required
          placeholder="e.g., Core Programming"
          value={editingDomain?.title || ''}
          class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        />
      </div>

      <div>
        <label for="description" class="block text-sm font-medium text-gray-700">Description</label>
        <textarea
          id="description"
          name="description"
          rows="3"
          required
          placeholder="Describe this domain and its purpose"
          class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        >{editingDomain?.description || ''}</textarea>
      </div>
    </div>

    <div class="flex items-center justify-end space-x-3 pt-4">
      <button
        type="button"
        onclick={closeModals}
        class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Cancel
      </button>
      <button
        type="submit"
        class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        {editingDomain ? 'Update' : 'Create'} Domain
      </button>
    </div>
  </form>
{/snippet}

<Modal
  isOpen={showDomainModal}
  title={editingDomain ? 'Edit Domain' : 'Add Domain'}
  size="md"
  onClose={closeModals}
>
  {@render domainModalContent()}
</Modal>

<!-- Competency Modal -->
{#snippet competencyModalContent()}
  <form method="POST" action="?/createCompetency" use:enhance>
    <input type="hidden" name="domainId" value={selectedDomainForCompetency} />
    
    <div class="space-y-4">
      <div>
        <label for="code" class="block text-sm font-medium text-gray-700">Code</label>
        <input
          type="text"
          id="code"
          name="code"
          required
          placeholder="e.g., TS.1.1"
          value={editingCompetency?.code || ''}
          class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        />
      </div>

      <div>
        <label for="title" class="block text-sm font-medium text-gray-700">Title</label>
        <input
          type="text"
          id="title"
          name="title"
          required
          placeholder="e.g., Programming Fundamentals"
          value={editingCompetency?.title || ''}
          class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        />
      </div>

      <div>
        <label for="description" class="block text-sm font-medium text-gray-700">Description</label>
        <textarea
          id="description"
          name="description"
          rows="3"
          required
          placeholder="Describe this competency"
          class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        >{editingCompetency?.description || ''}</textarea>
      </div>
    </div>

    <div class="flex items-center justify-end space-x-3 pt-4">
      <button
        type="button"
        onclick={closeModals}
        class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Cancel
      </button>
      <button
        type="submit"
        class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Create Competency
      </button>
    </div>
  </form>
{/snippet}

<Modal
  isOpen={showCompetencyModal}
  title={editingCompetency ? 'Edit Competency' : 'Add Competency'}
  size="md"
  onClose={closeModals}
>
  {@render competencyModalContent()}
</Modal>

<!-- Skill Modal -->
{#snippet skillModalContent()}
  <form method="POST" action="?/createSkill" use:enhance>
    <input type="hidden" name="competencyId" value={selectedCompetencyForSkill} />
    
    <div class="space-y-4">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label for="code" class="block text-sm font-medium text-gray-700">Code</label>
          <input
            type="text"
            id="code"
            name="code"
            required
            placeholder="e.g., TS.1.1.1"
            value={editingSkill?.code || ''}
            class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          />
        </div>

        <div>
          <label for="level" class="block text-sm font-medium text-gray-700">Level</label>
          <select
            id="level"
            name="level"
            required
            value={editingSkill?.level || 1}
            class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          >
            <option value="1">Level 1 (Basic)</option>
            <option value="2">Level 2 (Intermediate)</option>
            <option value="3">Level 3 (Advanced)</option>
          </select>
        </div>
      </div>

      <div>
        <label for="title" class="block text-sm font-medium text-gray-700">Title</label>
        <input
          type="text"
          id="title"
          name="title"
          required
          placeholder="e.g., Variables and Data Types"
          value={editingSkill?.title || ''}
          class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        />
      </div>

      <div>
        <label for="indicator" class="block text-sm font-medium text-gray-700">Indicator</label>
        <textarea
          id="indicator"
          name="indicator"
          rows="3"
          required
          placeholder="What students should be able to do to demonstrate this skill"
          class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        >{editingSkill?.indicator || ''}</textarea>
      </div>

      <div>
        <label for="assessment" class="block text-sm font-medium text-gray-700">Assessment</label>
        <textarea
          id="assessment"
          name="assessment"
          rows="3"
          required
          placeholder="How to assess and measure this skill"
          class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        >{editingSkill?.assessment || ''}</textarea>
      </div>
    </div>

    <div class="flex items-center justify-end space-x-3 pt-4">
      <button
        type="button"
        onclick={closeModals}
        class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Cancel
      </button>
      <button
        type="submit"
        class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Create Skill
      </button>
    </div>
  </form>
{/snippet}

<Modal
  isOpen={showSkillModal}
  title={editingSkill ? 'Edit Skill' : 'Add Skill'}
  size="lg"
  onClose={closeModals}
>
  {@render skillModalContent()}
</Modal>

<!-- Delete Confirmation Modal -->
{#snippet deleteModalContent()}
  {#if entityToDelete}
    <form method="POST" action="?/deleteEntity" use:enhance>
      <input type="hidden" name="entityType" value={entityToDelete.type} />
      <input type="hidden" name="entityId" value={entityToDelete.data.id} />
      
      <div class="mb-4">
        <p class="text-sm text-gray-900">
          Are you sure you want to delete <strong>{entityToDelete.data.code}: {entityToDelete.data.title}</strong>? 
          This action cannot be undone.
        </p>
        {#if entityToDelete.type === 'domain'}
          <p class="text-sm text-red-600 mt-2">
            This will also delete all associated competencies and skills.
          </p>
        {:else if entityToDelete.type === 'competency'}
          <p class="text-sm text-red-600 mt-2">
            This will also delete all associated skills.
          </p>
        {/if}
      </div>

      <div class="flex items-center justify-end space-x-3">
        <button
          type="button"
          onclick={closeModals}
          class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
        >
          Delete {entityToDelete.type.charAt(0).toUpperCase() + entityToDelete.type.slice(1)}
        </button>
      </div>
    </form>
  {/if}
{/snippet}

<Modal
  isOpen={showDeleteConfirm}
  title="Confirm Deletion"
  size="sm"
  onClose={closeModals}
>
  {@render deleteModalContent()}
</Modal>

<!-- Export Modal -->
{#snippet exportModalContent()}
  <form method="POST" action="?/exportFramework" use:enhance>
    <div class="mb-4">
      <p class="text-sm text-gray-900">
        This will export the complete competency framework as a JSON file that can be imported into other systems or used as a backup.
      </p>
    </div>

    <div class="flex items-center justify-end space-x-3">
      <button
        type="button"
        onclick={closeModals}
        class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Cancel
      </button>
      <button
        type="submit"
        class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Export Framework
      </button>
    </div>
  </form>
{/snippet}

<Modal
  isOpen={showExportModal}
  title="Export Competency Framework"
  size="sm"
  onClose={closeModals}
>
  {@render exportModalContent()}
</Modal>