<script lang="ts">
  import type { PageData } from './$types';
  import { goto } from '$app/navigation';
  import { enhance } from '$app/forms';
  
  let { data }: { data: PageData } = $props();
  
  // State management
  let activeTab = $state(data.activeTab);
  let selectedCourseId = $state(data.selectedCourse?.id || '');
  let showCreateCourseModal = $state(false);
  let showCreateContentModal = $state(false);
  let showAddStudentsModal = $state(false);
  let showAIGeneratorModal = $state(false);
  
  // Form states
  let isSubmitting = $state(false);
  let newCourseData = $state({ title: '', code: '', description: '' });
  let newContentData = $state({ title: '', description: '', type: 'LESSON', markdownContent: '' });
  let studentEmails = $state('');
  let aiPrompt = $state({ topic: '', contentType: 'LESSON', level: 'beginner' });
  
  // Content preview
  let showContentPreview = $state(false);
  let previewContent = $state<any>(null);
  
  $effect(() => {
    if (data.selectedCourse && selectedCourseId !== data.selectedCourse.id) {
      selectedCourseId = data.selectedCourse.id;
    }
  });
  
  function updateFilters() {
    const params = new URLSearchParams();
    if (selectedCourseId) params.set('courseId', selectedCourseId);
    if (activeTab !== 'content') params.set('tab', activeTab);
    goto(`?${params.toString()}`, { replaceState: true });
  }
  
  function switchTab(tab: string) {
    activeTab = tab;
    updateFilters();
  }
  
  function openCreateCourseModal() {
    newCourseData = { title: '', code: '', description: '' };
    showCreateCourseModal = true;
  }
  
  function openCreateContentModal() {
    newContentData = { title: '', description: '', type: 'LESSON', markdownContent: '' };
    showCreateContentModal = true;
  }
  
  function openAddStudentsModal() {
    studentEmails = '';
    showAddStudentsModal = true;
  }
  
  function openAIGeneratorModal() {
    aiPrompt = { topic: '', contentType: 'LESSON', level: 'beginner' };
    showAIGeneratorModal = true;
  }
  
  function previewContentItem(content: any) {
    previewContent = content;
    showContentPreview = true;
  }
  
  function renderMarkdownSection(section: any) {
    if (section.type === 'heading') {
      const HeadingTag = `h${Math.min(section.level + 1, 6)}` as keyof HTMLElementTagNameMap;
      return `<${HeadingTag} class="text-${4-section.level}xl font-bold mb-${section.level === 1 ? '6' : '4'} text-gray-900">${section.title}</${HeadingTag}>`;
    }
    return `<div class="prose prose-gray max-w-none mb-4">${section.content.replace(/\n/g, '<br>')}</div>`;
  }
  
  function getContentTypeIcon(type: string) {
    switch (type) {
      case 'LESSON': return '📚';
      case 'SLIDES': return '📊';
      case 'READING': return '📖';
      case 'VIDEO': return '🎥';
      case 'ASSIGNMENT_INSTRUCTIONS': return '📝';
      case 'SUPPLEMENTARY': return '📑';
      default: return '📄';
    }
  }
  
  function getContentTypeColor(type: string) {
    switch (type) {
      case 'LESSON': return 'bg-blue-100 text-blue-800';
      case 'SLIDES': return 'bg-green-100 text-green-800';
      case 'READING': return 'bg-purple-100 text-purple-800';
      case 'VIDEO': return 'bg-red-100 text-red-800';
      case 'ASSIGNMENT_INSTRUCTIONS': return 'bg-yellow-100 text-yellow-800';
      case 'SUPPLEMENTARY': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
  
  function formatDate(date: string | Date) {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }
  
  function handleSubmit() {
    isSubmitting = true;
    return async ({ result, update }: { result: any, update: () => Promise<void> }) => {
      isSubmitting = false;
      if (result.type === 'success') {
        await update();
        
        // Close modals
        showCreateCourseModal = false;
        showCreateContentModal = false;
        showAddStudentsModal = false;
        showAIGeneratorModal = false;
        
        // If a new course was created, redirect to it
        if (result.data?.courseId) {
          selectedCourseId = result.data.courseId;
          activeTab = 'content';
          updateFilters();
        }
      }
    };
  }
</script>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <div class="bg-white shadow-sm border-b">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center py-6">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Course Management</h1>
          <p class="text-sm text-gray-600 mt-1">
            Manage course content, students, and materials
          </p>
        </div>
        
        <div class="flex items-center space-x-4">
          <!-- Course Selector -->
          {#if data.courses.length > 0}
            <select
              bind:value={selectedCourseId}
              onchange={updateFilters}
              class="block rounded-lg border-0 py-2 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm"
            >
              {#each data.courses as course}
                <option value={course.id}>{course.code} - {course.title}</option>
              {/each}
            </select>
          {/if}
          
          <button
            onclick={openCreateCourseModal}
            class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            <svg class="-ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            New Course
          </button>
        </div>
      </div>
    </div>
  </div>

  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    {#if data.courses.length === 0}
      <!-- Empty State -->
      <div class="text-center py-12">
        <div class="text-gray-400 mb-4">
          <svg class="w-16 h-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <h3 class="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
        <p class="text-gray-600 mb-6">Get started by creating your first course.</p>
        <button
          onclick={openCreateCourseModal}
          class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          <svg class="-ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Create First Course
        </button>
      </div>
    {:else}
      <!-- Course Management Interface -->
      <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <!-- Statistics Sidebar -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-lg shadow-sm border p-6 mb-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Overview</h3>
            <div class="space-y-4">
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-600">Total Courses</span>
                <span class="text-lg font-semibold text-gray-900">{data.stats.totalCourses}</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-600">Total Students</span>
                <span class="text-lg font-semibold text-blue-600">{data.stats.totalStudents}</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-600">Course Content</span>
                <span class="text-lg font-semibold text-green-600">{data.stats.totalContent}</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-600">Assignments</span>
                <span class="text-lg font-semibold text-purple-600">{data.stats.totalAssignments}</span>
              </div>
            </div>
          </div>
          
          {#if data.selectedCourse}
            <!-- Selected Course Info -->
            <div class="bg-white rounded-lg shadow-sm border p-6">
              <h3 class="text-lg font-medium text-gray-900 mb-3">{data.selectedCourse.title}</h3>
              <p class="text-sm text-gray-600 mb-4">{data.selectedCourse.description || 'No description available'}</p>
              <div class="space-y-2">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">Course Code</span>
                  <span class="font-medium">{data.selectedCourse.code}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">Enrolled Students</span>
                  <span class="font-medium">{data.selectedCourse._count.enrollments}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">Content Items</span>
                  <span class="font-medium">{data.selectedCourse._count.content}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">Assignments</span>
                  <span class="font-medium">{data.selectedCourse._count.assignments}</span>
                </div>
              </div>
            </div>
          {/if}
        </div>

        <!-- Main Content -->
        <div class="lg:col-span-3">
          {#if data.selectedCourse}
            <!-- Tab Navigation -->
            <div class="bg-white rounded-lg shadow-sm border mb-6">
              <div class="border-b border-gray-200">
                <nav class="-mb-px flex space-x-8 px-6" aria-label="Tabs">
                  <button
                    onclick={() => switchTab('content')}
                    class="py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap {activeTab === 'content' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}"
                  >
                    <svg class="-ml-0.5 mr-2 h-4 w-4 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Course Content
                  </button>
                  <button
                    onclick={() => switchTab('students')}
                    class="py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap {activeTab === 'students' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}"
                  >
                    <svg class="-ml-0.5 mr-2 h-4 w-4 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-2.239" />
                    </svg>
                    Students ({data.selectedCourse._count.enrollments})
                  </button>
                  <button
                    onclick={() => switchTab('modules')}
                    class="py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap {activeTab === 'modules' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}"
                  >
                    <svg class="-ml-0.5 mr-2 h-4 w-4 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    Modules
                  </button>
                </nav>
              </div>
              
              <!-- Tab Content -->
              <div class="p-6">
                {#if activeTab === 'content'}
                  <!-- Course Content Tab -->
                  <div class="flex justify-between items-center mb-6">
                    <div>
                      <h3 class="text-lg font-medium text-gray-900">Course Content</h3>
                      <p class="text-sm text-gray-600">Manage lessons, slides, readings, and other materials</p>
                    </div>
                    <div class="flex space-x-3">
                      <button
                        onclick={openAIGeneratorModal}
                        class="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                      >
                        <svg class="-ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        AI Generate
                      </button>
                      <button
                        onclick={openCreateContentModal}
                        class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                      >
                        <svg class="-ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                        </svg>
                        Add Content
                      </button>
                    </div>
                  </div>
                  
                  {#if data.selectedCourse.content.length === 0}
                    <div class="text-center py-8">
                      <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <h3 class="mt-2 text-sm font-medium text-gray-900">No content yet</h3>
                      <p class="mt-1 text-sm text-gray-500">Get started by adding your first piece of course content.</p>
                      <div class="mt-6">
                        <button
                          onclick={openCreateContentModal}
                          class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                        >
                          <svg class="-ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                          </svg>
                          Add Content
                        </button>
                      </div>
                    </div>
                  {:else}
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {#each data.selectedCourse.content as content}
                        <div class="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                          <div class="flex items-start justify-between mb-3">
                            <div class="flex items-center space-x-2">
                              <span class="text-xl">{getContentTypeIcon(content.type)}</span>
                              <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium {getContentTypeColor(content.type)}">
                                {content.type.toLowerCase()}
                              </span>
                            </div>
                            <span class="text-xs text-gray-500">#{content.order}</span>
                          </div>
                          
                          <h4 class="text-sm font-medium text-gray-900 mb-2">{content.title}</h4>
                          {#if content.description}
                            <p class="text-xs text-gray-600 mb-3 line-clamp-2">{content.description}</p>
                          {/if}
                          
                          <div class="flex items-center justify-between text-xs text-gray-500">
                            <span>By {content.createdBy.name}</span>
                            <span>{formatDate(content.createdAt)}</span>
                          </div>
                          
                          <div class="mt-3 flex space-x-2">
                            <button
                              onclick={() => previewContentItem(content)}
                              class="px-3 py-1.5 bg-white text-gray-700 text-xs font-medium rounded border hover:bg-gray-50"
                            >
                              Preview
                            </button>
                            <a 
                              href="/content/{content.id}"
                              class="px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded hover:bg-green-700 text-center"
                            >
                              View
                            </a>
                            <button class="px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700">
                              Edit
                            </button>
                          </div>
                        </div>
                      {/each}
                    </div>
                  {/if}
                  
                {:else if activeTab === 'students'}
                  <!-- Students Tab -->
                  <div class="flex justify-between items-center mb-6">
                    <div>
                      <h3 class="text-lg font-medium text-gray-900">Student Management</h3>
                      <p class="text-sm text-gray-600">Add, remove, and manage student enrollments</p>
                    </div>
                    <button
                      onclick={openAddStudentsModal}
                      class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                    >
                      <svg class="-ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      Add Students
                    </button>
                  </div>
                  
                  {#if data.selectedCourse.enrollments.length === 0}
                    <div class="text-center py-8">
                      <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-2.239" />
                      </svg>
                      <h3 class="mt-2 text-sm font-medium text-gray-900">No students enrolled</h3>
                      <p class="mt-1 text-sm text-gray-500">Start building your class by adding students.</p>
                      <div class="mt-6">
                        <button
                          onclick={openAddStudentsModal}
                          class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                        >
                          <svg class="-ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                          </svg>
                          Add Students
                        </button>
                      </div>
                    </div>
                  {:else}
                    <div class="bg-white border border-gray-200 rounded-lg">
                      <div class="overflow-hidden">
                        <table class="min-w-full divide-y divide-gray-200">
                          <thead class="bg-gray-50">
                            <tr>
                              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Enrolled</th>
                              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                          </thead>
                          <tbody class="bg-white divide-y divide-gray-200">
                            {#each data.selectedCourse.enrollments as enrollment}
                              <tr>
                                <td class="px-6 py-4 whitespace-nowrap">
                                  <div class="flex items-center">
                                    <div class="flex-shrink-0 h-8 w-8">
                                      <div class="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                                        <span class="text-xs font-medium text-blue-800">
                                          {enrollment.student.name?.charAt(0).toUpperCase() || 'U'}
                                        </span>
                                      </div>
                                    </div>
                                    <div class="ml-3">
                                      <div class="text-sm font-medium text-gray-900">
                                        {enrollment.student.name || 'Unnamed Student'}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {enrollment.student.email}
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {formatDate(enrollment.enrolledAt)}
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                  <form method="POST" action="?/removeStudent" use:enhance={handleSubmit} class="inline">
                                    <input type="hidden" name="courseId" value={data.selectedCourse?.id} />
                                    <input type="hidden" name="studentId" value={enrollment.student.id} />
                                    <button
                                      type="submit"
                                      class="text-red-600 hover:text-red-900"
                                    >
                                      Remove
                                    </button>
                                  </form>
                                </td>
                              </tr>
                            {/each}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  {/if}
                  
                {:else if activeTab === 'modules'}
                  <!-- Modules Tab -->
                  <div class="flex justify-between items-center mb-6">
                    <div>
                      <h3 class="text-lg font-medium text-gray-900">Course Modules</h3>
                      <p class="text-sm text-gray-600">Organize content into structured learning modules</p>
                    </div>
                    <button
                      class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                    >
                      <svg class="-ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                      </svg>
                      Create Module
                    </button>
                  </div>
                  
                  {#if data.selectedCourse.modules.length === 0}
                    <div class="text-center py-8">
                      <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      <h3 class="mt-2 text-sm font-medium text-gray-900">No modules yet</h3>
                      <p class="mt-1 text-sm text-gray-500">Create modules to organize your course content into structured learning paths.</p>
                    </div>
                  {:else}
                    <div class="space-y-4">
                      {#each data.selectedCourse.modules as module}
                        <div class="bg-gray-50 rounded-lg p-6">
                          <div class="flex items-center justify-between mb-4">
                            <div>
                              <h4 class="text-lg font-medium text-gray-900">{module.title}</h4>
                              {#if module.description}
                                <p class="text-sm text-gray-600 mt-1">{module.description}</p>
                              {/if}
                            </div>
                            <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {module.contents.length} items
                            </span>
                          </div>
                          
                          {#if module.contents.length > 0}
                            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                              {#each module.contents as moduleContent}
                                <div class="bg-white rounded p-3 border">
                                  <div class="flex items-center space-x-2 mb-2">
                                    <span class="text-sm">{getContentTypeIcon(moduleContent.content.type)}</span>
                                    <span class="text-sm font-medium text-gray-900">{moduleContent.content.title}</span>
                                  </div>
                                  <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium {getContentTypeColor(moduleContent.content.type)}">
                                    {moduleContent.content.type.toLowerCase()}
                                  </span>
                                </div>
                              {/each}
                            </div>
                          {:else}
                            <p class="text-sm text-gray-500 italic">No content added to this module yet.</p>
                          {/if}
                        </div>
                      {/each}
                    </div>
                  {/if}
                {/if}
              </div>
            </div>
          {:else}
            <div class="text-center py-12">
              <p class="text-gray-500">Select a course to manage its content and students.</p>
            </div>
          {/if}
        </div>
      </div>
    {/if}
  </div>
</div>

<!-- Create Course Modal -->
{#if showCreateCourseModal}
  <div class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onclick={() => showCreateCourseModal = false}></div>
      
      <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
      
      <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
        <form method="POST" action="?/createCourse" use:enhance={handleSubmit}>
          <div>
            <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100">
              <svg class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div class="mt-3 text-center sm:mt-5">
              <h3 class="text-lg leading-6 font-medium text-gray-900">Create New Course</h3>
            </div>
          </div>
          
          <div class="mt-5 space-y-4">
            <div>
              <label for="title" class="block text-sm font-medium text-gray-700">Course Title</label>
              <input
                type="text"
                name="title"
                id="title"
                required
                bind:value={newCourseData.title}
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Introduction to Programming"
              />
            </div>
            
            <div>
              <label for="code" class="block text-sm font-medium text-gray-700">Course Code</label>
              <input
                type="text"
                name="code"
                id="code"
                required
                bind:value={newCourseData.code}
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="CS101"
              />
            </div>
            
            <div>
              <label for="description" class="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="description"
                id="description"
                rows="3"
                bind:value={newCourseData.description}
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Course description..."
              ></textarea>
            </div>
          </div>
          
          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              type="submit"
              disabled={isSubmitting}
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:col-start-2 sm:text-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Creating...' : 'Create Course'}
            </button>
            <button
              type="button"
              onclick={() => showCreateCourseModal = false}
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}

<!-- Create Content Modal -->
{#if showCreateContentModal}
  <div class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onclick={() => showCreateContentModal = false}></div>
      
      <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
      
      <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full sm:p-6">
        <form method="POST" action="?/createContent" use:enhance={handleSubmit}>
          <input type="hidden" name="courseId" value={data.selectedCourse?.id} />
          
          <div class="mb-6">
            <h3 class="text-lg leading-6 font-medium text-gray-900">Add Course Content</h3>
            <p class="mt-1 text-sm text-gray-500">Create new learning material from markdown</p>
          </div>
          
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="space-y-4">
              <div>
                <label for="content-title" class="block text-sm font-medium text-gray-700">Title</label>
                <input
                  type="text"
                  name="title"
                  id="content-title"
                  required
                  bind:value={newContentData.title}
                  class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Lesson 1: Introduction"
                />
              </div>
              
              <div>
                <label for="content-type" class="block text-sm font-medium text-gray-700">Content Type</label>
                <select
                  name="type"
                  id="content-type"
                  bind:value={newContentData.type}
                  class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="LESSON">Lesson</option>
                  <option value="SLIDES">Slides</option>
                  <option value="READING">Reading</option>
                  <option value="VIDEO">Video</option>
                  <option value="ASSIGNMENT_INSTRUCTIONS">Assignment Instructions</option>
                  <option value="SUPPLEMENTARY">Supplementary Material</option>
                </select>
              </div>
              
              <div>
                <label for="content-description" class="block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  name="description"
                  id="content-description"
                  rows="3"
                  bind:value={newContentData.description}
                  class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Brief description of the content..."
                ></textarea>
              </div>
            </div>
            
            <div>
              <label for="content-markdown" class="block text-sm font-medium text-gray-700">Markdown Content</label>
              <textarea
                name="markdownContent"
                id="content-markdown"
                rows="15"
                required
                bind:value={newContentData.markdownContent}
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm font-mono text-sm"
                placeholder="# Heading 1

## Introduction

Your content here...

- Point 1
- Point 2
- Point 3

## Summary

Conclusion..."
              ></textarea>
            </div>
          </div>
          
          <div class="mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              type="submit"
              disabled={isSubmitting}
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:col-start-2 sm:text-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Creating...' : 'Create Content'}
            </button>
            <button
              type="button"
              onclick={() => showCreateContentModal = false}
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}

<!-- Add Students Modal -->
{#if showAddStudentsModal}
  <div class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onclick={() => showAddStudentsModal = false}></div>
      
      <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
      
      <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
        <form method="POST" action="?/addStudents" use:enhance={handleSubmit}>
          <input type="hidden" name="courseId" value={data.selectedCourse?.id} />
          
          <div>
            <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100">
              <svg class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <div class="mt-3 text-center sm:mt-5">
              <h3 class="text-lg leading-6 font-medium text-gray-900">Add Students</h3>
              <div class="mt-2">
                <p class="text-sm text-gray-500">
                  Add students by entering their email addresses, one per line
                </p>
              </div>
            </div>
          </div>
          
          <div class="mt-5">
            <label for="studentEmails" class="block text-sm font-medium text-gray-700">Student Email Addresses</label>
            <textarea
              name="studentEmails"
              id="studentEmails"
              rows="8"
              required
              bind:value={studentEmails}
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="student1@example.com
student2@example.com
student3@example.com"
            ></textarea>
            <p class="mt-2 text-sm text-gray-500">Enter one email address per line. New user accounts will be created automatically for students not already in the system.</p>
          </div>
          
          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              type="submit"
              disabled={isSubmitting}
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:col-start-2 sm:text-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Adding...' : 'Add Students'}
            </button>
            <button
              type="button"
              onclick={() => showAddStudentsModal = false}
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}

<!-- AI Generator Modal -->
{#if showAIGeneratorModal}
  <div class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onclick={() => showAIGeneratorModal = false}></div>
      
      <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
      
      <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
        <form method="POST" action="?/generateContent" use:enhance={handleSubmit}>
          <div>
            <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-purple-100">
              <svg class="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div class="mt-3 text-center sm:mt-5">
              <h3 class="text-lg leading-6 font-medium text-gray-900">AI Content Generator</h3>
              <div class="mt-2">
                <p class="text-sm text-gray-500">
                  Generate course content using AI based on your specifications
                </p>
              </div>
            </div>
          </div>
          
          <div class="mt-5 space-y-4">
            <div>
              <label for="ai-topic" class="block text-sm font-medium text-gray-700">Topic</label>
              <input
                type="text"
                name="topic"
                id="ai-topic"
                required
                bind:value={aiPrompt.topic}
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                placeholder="Introduction to Variables in Python"
              />
            </div>
            
            <div>
              <label for="ai-content-type" class="block text-sm font-medium text-gray-700">Content Type</label>
              <select
                name="contentType"
                id="ai-content-type"
                bind:value={aiPrompt.contentType}
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
              >
                <option value="LESSON">Lesson</option>
                <option value="SLIDES">Slides</option>
                <option value="READING">Reading</option>
                <option value="ASSIGNMENT_INSTRUCTIONS">Assignment Instructions</option>
              </select>
            </div>
            
            <div>
              <label for="ai-level" class="block text-sm font-medium text-gray-700">Difficulty Level</label>
              <select
                name="level"
                id="ai-level"
                bind:value={aiPrompt.level}
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
          
          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              type="submit"
              disabled={isSubmitting}
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-purple-600 text-base font-medium text-white hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 sm:col-start-2 sm:text-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Generating...' : 'Generate Content'}
            </button>
            <button
              type="button"
              onclick={() => showAIGeneratorModal = false}
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}

<!-- Content Preview Modal -->
{#if showContentPreview && previewContent}
  <div class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onclick={() => showContentPreview = false}></div>
      
      <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
      
      <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full sm:p-6">
        <div class="flex items-center justify-between mb-6">
          <div>
            <div class="flex items-center space-x-3">
              <span class="text-2xl">{getContentTypeIcon(previewContent.type)}</span>
              <div>
                <h3 class="text-xl font-medium text-gray-900">{previewContent.title}</h3>
                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium {getContentTypeColor(previewContent.type)}">
                  {previewContent.type.toLowerCase()}
                </span>
              </div>
            </div>
            {#if previewContent.description}
              <p class="text-gray-600 mt-2">{previewContent.description}</p>
            {/if}
          </div>
          <button
            onclick={() => showContentPreview = false}
            class="text-gray-400 hover:text-gray-600"
          >
            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div class="max-h-96 overflow-y-auto">
          <div class="prose prose-gray max-w-none">
            {#if previewContent.jsonContent && previewContent.jsonContent.sections}
              {#each previewContent.jsonContent.sections as section}
                {@html renderMarkdownSection(section)}
              {/each}
            {:else}
              <div class="whitespace-pre-wrap font-mono text-sm bg-gray-50 p-4 rounded">
                {previewContent.markdownContent}
              </div>
            {/if}
          </div>
        </div>
        
        <div class="mt-6 flex justify-end space-x-3">
          <button
            onclick={() => showContentPreview = false}
            class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Close
          </button>
          <button
            class="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700"
          >
            Edit Content
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}