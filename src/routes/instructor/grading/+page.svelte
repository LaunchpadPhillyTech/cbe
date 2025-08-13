<script lang="ts">
  import type { PageData } from './$types';
  
  let { data }: { data: PageData } = $props();
  
  // Filter state
  let selectedCourse = $state(data.filters.course || '');
  let selectedStatus = $state(data.filters.status || '');
  let selectedAssignment = $state(data.filters.assignment || '');
  
  // UI state
  let searchTerm = $state('');
  let activeTab = $state('submissions'); // 'submissions' or 'follow-up'
  
  // Email modal state
  let showEmailModal = $state(false);
  let selectedStudentForEmail = $state(null);
  let emailContent = $state('');
  let isGeneratingEmail = $state(false);
  let emailGenerationError = $state('');
  
  function getStatusColor(status: string) {
    switch (status) {
      case 'SUBMITTED': return 'bg-blue-100 text-blue-800';
      case 'GRADED': return 'bg-green-100 text-green-800';
      case 'RETURNED': return 'bg-purple-100 text-purple-800';
      case 'DRAFT': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
  
  function getStatusPriority(status: string) {
    switch (status) {
      case 'SUBMITTED': return 1; // Highest priority
      case 'GRADED': return 2;
      case 'RETURNED': return 3;
      case 'DRAFT': return 4;
      default: return 5;
    }
  }
  
  function getSkillLevelBadgeColor(level: number) {
    switch (level) {
      case 1: return 'bg-green-100 text-green-800';
      case 2: return 'bg-yellow-100 text-yellow-800';
      case 3: return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
  
  function formatDate(dateInput: string | Date | null) {
    if (!dateInput) return 'Not submitted';
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  function getDaysAgo(dateInput: string | Date | null) {
    if (!dateInput) return null;
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return '1 day ago';
    return `${diffDays} days ago`;
  }
  
  // Apply filters and search using Svelte 5 $derived
  let filteredSubmissions = $derived(data.submissions.filter(submission => {
    // Course filter
    if (selectedCourse && submission.assignment.course.id !== selectedCourse) {
      return false;
    }
    
    // Status filter
    if (selectedStatus && submission.status !== selectedStatus) {
      return false;
    }
    
    // Assignment filter
    if (selectedAssignment && submission.assignment.id !== selectedAssignment) {
      return false;
    }
    
    // Search filter
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      const studentName = submission.student.name?.toLowerCase() || '';
      const studentEmail = submission.student.email.toLowerCase();
      const assignmentTitle = submission.assignment.title.toLowerCase();
      const courseCode = submission.assignment.course.code.toLowerCase();
      
      if (!studentName.includes(search) && 
          !studentEmail.includes(search) && 
          !assignmentTitle.includes(search) && 
          !courseCode.includes(search)) {
        return false;
      }
    }
    
    return true;
  }));
  
  // Get filtered assignments based on selected course using Svelte 5 $derived
  let filteredAssignments = $derived(selectedCourse 
    ? data.assignments.filter(a => a.course.code === data.courses.find(c => c.id === selectedCourse)?.code)
    : data.assignments);
  
  function applyFilters() {
    const params = new URLSearchParams();
    if (selectedCourse) params.set('course', selectedCourse);
    if (selectedStatus) params.set('status', selectedStatus);
    if (selectedAssignment) params.set('assignment', selectedAssignment);
    
    const url = new URL(window.location.href);
    url.search = params.toString();
    window.history.pushState({}, '', url);
    window.location.reload();
  }
  
  function clearFilters() {
    selectedCourse = '';
    selectedStatus = '';
    selectedAssignment = '';
    searchTerm = '';
    
    window.history.pushState({}, '', '/instructor/grading');
    window.location.reload();
  }
  
  // Email modal functions
  async function openEmailModal(studentData) {
    selectedStudentForEmail = studentData;
    showEmailModal = true;
    emailContent = '';
    emailGenerationError = '';
    
    // Auto-generate email when modal opens
    await generateEmail();
  }
  
  function closeEmailModal() {
    showEmailModal = false;
    selectedStudentForEmail = null;
    emailContent = '';
    emailGenerationError = '';
    isGeneratingEmail = false;
  }
  
  async function generateEmail() {
    if (!selectedStudentForEmail) return;
    
    isGeneratingEmail = true;
    emailGenerationError = '';
    
    try {
      const response = await fetch('/api/generate-follow-up-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId: selectedStudentForEmail.student.id,
        }),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to generate email');
      }
      
      emailContent = result.emailContent;
    } catch (error) {
      console.error('Error generating email:', error);
      emailGenerationError = error.message || 'Failed to generate email. Please try again.';
    } finally {
      isGeneratingEmail = false;
    }
  }
  
  async function sendEmail() {
    if (!selectedStudentForEmail || !emailContent.trim()) return;
    
    try {
      const response = await fetch('/api/send-follow-up-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId: selectedStudentForEmail.student.id,
          emailContent: emailContent.trim(),
          subject: `Follow-up: Missing Assignments - ${selectedStudentForEmail.totalMissing} assignment${selectedStudentForEmail.totalMissing > 1 ? 's' : ''} overdue`,
        }),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to send email');
      }
      
      // Show success message
      alert(`✅ Email successfully sent to ${selectedStudentForEmail.student.name}!\n\nThe communication has been logged and you can track responses in the system.`);
      
      // Close modal and potentially refresh the page to show updated communication data
      closeEmailModal();
      
      // Optionally reload the page to refresh the communication data
      window.location.reload();
      
    } catch (error) {
      console.error('Error sending email:', error);
      alert(`❌ Failed to send email: ${error.message}`);
    }
  }
</script>

<div class="px-4 py-6 sm:px-0">
  <!-- Header -->
  <div class="mb-8">
    <div class="md:flex md:items-center md:justify-between">
      <div class="min-w-0 flex-1">
        <h1 class="text-3xl font-bold leading-7 text-gray-900 sm:truncate sm:text-4xl sm:tracking-tight">
          Grading & Feedback
        </h1>
        <p class="mt-1 text-sm text-gray-500">
          Review submissions, provide grades and feedback to students
        </p>
      </div>
    </div>
  </div>

  <!-- Tab Navigation -->
  <div class="mb-8">
    <div class="border-b border-gray-200">
      <nav class="-mb-px flex space-x-8">
        <button
          onclick={() => activeTab = 'submissions'}
          class="py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap {activeTab === 'submissions' ? 'border-purple-500 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}"
        >
          <svg class="-ml-0.5 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Submissions Queue
          {#if data.overallStats.pending > 0}
            <span class="ml-2 inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
              {data.overallStats.pending}
            </span>
          {/if}
        </button>
        
        <button
          onclick={() => activeTab = 'follow-up'}
          class="py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap {activeTab === 'follow-up' ? 'border-purple-500 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}"
        >
          <svg class="-ml-0.5 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          Student Follow-up
          {#if data.studentsWithMissingWork && data.studentsWithMissingWork.length > 0}
            <span class="ml-2 inline-flex items-center rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-800">
              {data.studentsWithMissingWork.length}
            </span>
          {/if}
        </button>
      </nav>
    </div>
  </div>

  <!-- Tab Content -->
  {#if activeTab === 'submissions'}
    <!-- Overview Statistics -->
    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
    <div class="bg-white overflow-hidden shadow rounded-lg">
      <div class="p-5">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <svg class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div class="ml-5 w-0 flex-1">
            <dl>
              <dt class="text-sm font-medium text-gray-500 truncate">Pending Review</dt>
              <dd class="text-lg font-medium text-gray-900">{data.overallStats.pending}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>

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
              <dt class="text-sm font-medium text-gray-500 truncate">Graded</dt>
              <dd class="text-lg font-medium text-gray-900">{data.overallStats.graded}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white overflow-hidden shadow rounded-lg">
      <div class="p-5">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <svg class="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <div class="ml-5 w-0 flex-1">
            <dl>
              <dt class="text-sm font-medium text-gray-500 truncate">Returned</dt>
              <dd class="text-lg font-medium text-gray-900">{data.overallStats.returned}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white overflow-hidden shadow rounded-lg">
      <div class="p-5">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <svg class="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div class="ml-5 w-0 flex-1">
            <dl>
              <dt class="text-sm font-medium text-gray-500 truncate">Recent (7 days)</dt>
              <dd class="text-lg font-medium text-gray-900">{data.overallStats.recentSubmissions}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Filters -->
  <div class="bg-white shadow sm:rounded-lg mb-8">
    <div class="px-4 py-5 sm:p-6">
      <h3 class="text-lg font-medium text-gray-900 mb-4">Filter Submissions</h3>
      
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-4">
        <!-- Course Filter -->
        <div>
          <label for="course-filter" class="block text-sm font-medium text-gray-700">Course</label>
          <select 
            id="course-filter"
            bind:value={selectedCourse}
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
          >
            <option value="">All Courses</option>
            {#each data.courses as course}
              <option value={course.id}>{course.code} - {course.title}</option>
            {/each}
          </select>
        </div>

        <!-- Status Filter -->
        <div>
          <label for="status-filter" class="block text-sm font-medium text-gray-700">Status</label>
          <select 
            id="status-filter"
            bind:value={selectedStatus}
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
          >
            <option value="">All Statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="GRADED">Graded</option>
            <option value="RETURNED">Returned</option>
            <option value="DRAFT">Draft</option>
          </select>
        </div>

        <!-- Assignment Filter -->
        <div>
          <label for="assignment-filter" class="block text-sm font-medium text-gray-700">Assignment</label>
          <select 
            id="assignment-filter"
            bind:value={selectedAssignment}
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
          >
            <option value="">All Assignments</option>
            {#each filteredAssignments as assignment}
              <option value={assignment.id}>{assignment.title}</option>
            {/each}
          </select>
        </div>

        <!-- Search -->
        <div>
          <label for="search" class="block text-sm font-medium text-gray-700">Search</label>
          <input 
            type="text" 
            id="search"
            bind:value={searchTerm}
            placeholder="Student name, email, assignment..."
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
          />
        </div>
      </div>

      <div class="flex space-x-3">
        <button 
          onclick={applyFilters}
          class="inline-flex items-center rounded-md bg-purple-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-700"
        >
          Apply Filters
        </button>
        <button 
          onclick={clearFilters}
          class="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
        >
          Clear All
        </button>
      </div>
    </div>
  </div>

  <!-- Submissions Queue -->
  <div class="bg-white shadow overflow-hidden sm:rounded-md">
    <div class="px-4 py-5 sm:p-6 border-b border-gray-200">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-medium text-gray-900">
          Submission Queue ({filteredSubmissions.length})
        </h3>
        {#if data.overallStats.pending > 0}
          <span class="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
            {data.overallStats.pending} need attention
          </span>
        {/if}
      </div>
    </div>
    
    {#if filteredSubmissions.length === 0}
      <div class="text-center py-12">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 class="mt-2 text-sm font-semibold text-gray-900">No submissions found</h3>
        <p class="mt-1 text-sm text-gray-500">
          {searchTerm || selectedCourse || selectedStatus || selectedAssignment 
            ? 'Try adjusting your filters or search criteria.' 
            : 'Students haven\'t submitted any assignments yet.'}
        </p>
      </div>
    {:else}
      <ul role="list" class="divide-y divide-gray-200">
        {#each filteredSubmissions as submission}
          <li class="px-4 py-4 hover:bg-gray-50">
            <div class="flex items-center justify-between">
              <div class="min-w-0 flex-1">
                <div class="flex items-center space-x-3 mb-2">
                  <h4 class="text-sm font-medium text-gray-900">
                    {submission.student.name || 'Unnamed Student'}
                  </h4>
                  <span class="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium {getStatusColor(submission.status)}">
                    {submission.status}
                  </span>
                  {#if submission.assignment.skill}
                    <span class="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium {getSkillLevelBadgeColor(submission.assignment.skill.level)}">
                      Level {submission.assignment.skill.level}
                    </span>
                  {/if}
                </div>
                
                <div class="space-y-1">
                  <div class="flex items-center space-x-4 text-sm text-gray-500">
                    <span class="font-medium">{submission.assignment.title}</span>
                    <span>•</span>
                    <span>{submission.assignment.course.code}</span>
                    {#if submission.submittedAt}
                      <span>•</span>
                      <span>Submitted {formatDate(submission.submittedAt)}</span>
                      <span class="text-xs">({getDaysAgo(submission.submittedAt)})</span>
                    {/if}
                  </div>
                  
                  {#if submission.assignment.skill}
                    <div class="flex items-center space-x-2 text-xs text-gray-500">
                      <span class="inline-flex items-center rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700">
                        {submission.assignment.skill.code}
                      </span>
                      <span>{submission.assignment.skill.title}</span>
                    </div>
                  {/if}

                  {#if submission.score !== null && submission.maxScore !== null}
                    <div class="flex items-center space-x-2 text-sm">
                      <span class="text-gray-500">Score:</span>
                      <span class="font-medium text-gray-900">
                        {submission.score}/{submission.maxScore} 
                        ({Math.round((submission.score / submission.maxScore) * 100)}%)
                      </span>
                    </div>
                  {/if}
                </div>
              </div>
              
              <div class="flex items-center space-x-2">
                {#if submission.status === 'SUBMITTED'}
                  <a 
                    href="/instructor/grading/{submission.id}"
                    class="inline-flex items-center rounded-md bg-purple-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-700"
                  >
                    <svg class="-ml-0.5 mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                    Grade Now
                  </a>
                {:else}
                  <a 
                    href="/instructor/grading/{submission.id}"
                    class="text-purple-600 hover:text-purple-900 text-sm font-medium"
                  >
                    View/Edit
                  </a>
                {/if}
                
                <a 
                  href="/instructor/assignments/{submission.assignment.id}"
                  class="text-gray-600 hover:text-gray-900 text-sm font-medium"
                >
                  Assignment
                </a>
              </div>
            </div>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
  
  {:else if activeTab === 'follow-up'}
    <!-- Student Follow-up Tab -->
    <div class="space-y-6">
      <!-- Follow-up Statistics -->
      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <svg class="h-6 w-6 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Students with Missing Work</dt>
                  <dd class="text-lg font-medium text-gray-900">{data.studentsWithMissingWork ? data.studentsWithMissingWork.length : 0}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <svg class="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Critical (7+ days overdue)</dt>
                  <dd class="text-lg font-medium text-gray-900">
                    {data.studentsWithMissingWork ? data.studentsWithMissingWork.filter(s => s.oldestOverdue >= 7).length : 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <svg class="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 18.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Recently Contacted</dt>
                  <dd class="text-lg font-medium text-gray-900">
                    {data.studentsWithMissingWork ? data.studentsWithMissingWork.filter(s => s.lastCommunication).length : 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <svg class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Total Missing Assignments</dt>
                  <dd class="text-lg font-medium text-gray-900">
                    {data.studentsWithMissingWork ? data.studentsWithMissingWork.reduce((sum, s) => sum + s.totalMissing, 0) : 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Students with Missing Work -->
      <div class="bg-white shadow overflow-hidden sm:rounded-md">
        <div class="px-4 py-5 sm:p-6 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900">
              Students Needing Follow-up ({data.studentsWithMissingWork ? data.studentsWithMissingWork.length : 0})
            </h3>
          </div>
        </div>
        
        {#if !data.studentsWithMissingWork || data.studentsWithMissingWork.length === 0}
          <div class="text-center py-12">
            <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 class="mt-2 text-sm font-semibold text-gray-900">All caught up!</h3>
            <p class="mt-1 text-sm text-gray-500">No students have missing assignments at this time.</p>
          </div>
        {:else}
          <ul role="list" class="divide-y divide-gray-200">
            {#each data.studentsWithMissingWork as studentData}
              <li class="px-4 py-6">
                <div class="flex items-start justify-between">
                  <div class="min-w-0 flex-1">
                    <!-- Student Info -->
                    <div class="flex items-center space-x-3 mb-3">
                      <h4 class="text-lg font-medium text-gray-900">
                        {studentData.student.name || 'Unnamed Student'}
                      </h4>
                      <span class="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium {studentData.oldestOverdue >= 7 ? 'bg-red-100 text-red-800' : studentData.oldestOverdue >= 3 ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'}">
                        {studentData.totalMissing} missing
                      </span>
                      {#if studentData.oldestOverdue >= 7}
                        <span class="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium bg-red-100 text-red-800">
                          Critical
                        </span>
                      {/if}
                    </div>
                    
                    <div class="mb-3 text-sm text-gray-500">
                      <span>{studentData.student.email}</span>
                      <span class="mx-2">•</span>
                      <span>Courses: {studentData.courses.join(', ')}</span>
                      <span class="mx-2">•</span>
                      <span>Oldest overdue: {studentData.oldestOverdue} days</span>
                    </div>

                    <!-- Missing Assignments -->
                    <div class="space-y-2">
                      <h5 class="text-sm font-medium text-gray-700">Missing Assignments:</h5>
                      <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {#each studentData.missingAssignments.slice(0, 4) as assignment}
                          <div class="flex items-center justify-between p-2 bg-gray-50 rounded text-xs">
                            <div>
                              <span class="font-medium">{assignment.title}</span>
                              <span class="text-gray-500">({assignment.courseCode})</span>
                            </div>
                            <span class="text-red-600 font-medium">
                              {assignment.daysOverdue}d overdue
                            </span>
                          </div>
                        {/each}
                        {#if studentData.missingAssignments.length > 4}
                          <div class="text-xs text-gray-500 col-span-full text-center">
                            +{studentData.missingAssignments.length - 4} more assignments
                          </div>
                        {/if}
                      </div>
                    </div>

                    <!-- Attendance Information -->
                    {#if studentData.attendanceMetrics}
                      <div class="mt-4 border-t border-gray-100 pt-3">
                        <h5 class="text-sm font-medium text-gray-700 mb-2">Attendance Summary (Last 30 days)</h5>
                        <div class="grid grid-cols-4 gap-3 mb-3">
                          <div class="text-center">
                            <div class="text-lg font-semibold {studentData.attendanceMetrics.attendanceRate >= 90 ? 'text-green-600' : studentData.attendanceMetrics.attendanceRate >= 75 ? 'text-yellow-600' : 'text-red-600'}">
                              {studentData.attendanceMetrics.attendanceRate}%
                            </div>
                            <div class="text-xs text-gray-500">Rate</div>
                          </div>
                          <div class="text-center">
                            <div class="text-sm font-semibold text-green-600">
                              {studentData.attendanceMetrics.presentCount}
                            </div>
                            <div class="text-xs text-gray-500">Present</div>
                          </div>
                          <div class="text-center">
                            <div class="text-sm font-semibold text-red-600">
                              {studentData.attendanceMetrics.absentCount}
                            </div>
                            <div class="text-xs text-gray-500">Absent</div>
                          </div>
                          <div class="text-center">
                            <div class="text-sm font-semibold text-gray-600">
                              {studentData.attendanceMetrics.totalClasses}
                            </div>
                            <div class="text-xs text-gray-500">Classes</div>
                          </div>
                        </div>
                        
                        {#if studentData.attendanceMetrics.lastSeenDate}
                          <div class="text-sm">
                            <span class="text-gray-600">Last seen:</span>
                            <span class="font-medium {studentData.attendanceMetrics.daysSinceLastSeen > 7 ? 'text-red-600' : studentData.attendanceMetrics.daysSinceLastSeen > 3 ? 'text-yellow-600' : 'text-green-600'}">
                              {new Date(studentData.attendanceMetrics.lastSeenDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              ({studentData.attendanceMetrics.daysSinceLastSeen} days ago)
                            </span>
                          </div>
                        {:else}
                          <div class="text-sm text-red-600">
                            <span class="font-medium">⚠ No recent attendance records</span>
                          </div>
                        {/if}

                        <!-- Recent Attendance Comments -->
                        {#if studentData.recentAttendanceComments && studentData.recentAttendanceComments.length > 0}
                          <div class="mt-3">
                            <h6 class="text-xs font-medium text-gray-600 mb-2">Recent Comments:</h6>
                            <div class="space-y-2">
                              {#each studentData.recentAttendanceComments as comment}
                                <div class="p-2 bg-yellow-50 rounded-md text-xs">
                                  <div class="flex items-center justify-between mb-1">
                                    <span class="text-xs font-medium text-gray-600">
                                      {comment.courseCode} • {new Date(comment.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </span>
                                    <span class="text-xs px-1.5 py-0.5 rounded {
                                      comment.status === 'ABSENT' ? 'bg-red-100 text-red-700' :
                                      comment.status === 'LATE' ? 'bg-yellow-100 text-yellow-700' :
                                      comment.status === 'EXCUSED' ? 'bg-blue-100 text-blue-700' :
                                      'bg-gray-100 text-gray-700'
                                    }">
                                      {comment.status.toLowerCase()}
                                    </span>
                                  </div>
                                  <p class="text-gray-700 text-xs">💬 {comment.notes}</p>
                                </div>
                              {/each}
                            </div>
                          </div>
                        {/if}
                      </div>
                    {/if}

                    <!-- Last Communication -->
                    {#if studentData.lastCommunication}
                      <div class="mt-3 p-2 bg-blue-50 rounded text-xs">
                        <span class="text-blue-800">
                          Last contacted {studentData.daysSinceLastCommunication} days ago
                        </span>
                      </div>
                    {/if}
                  </div>
                  
                  <!-- Action Buttons -->
                  <div class="ml-6 flex flex-col space-y-2">
                    <button 
                      onclick={() => openEmailModal(studentData)}
                      class="inline-flex items-center rounded-md bg-orange-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-orange-700 {studentData.lastCommunication && studentData.daysSinceLastCommunication < 3 ? 'opacity-50 cursor-not-allowed' : ''}"
                      disabled={studentData.lastCommunication && studentData.daysSinceLastCommunication < 3}
                    >
                      <svg class="-ml-0.5 mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      Send Follow-up
                    </button>
                    
                    <a 
                      href="mailto:{studentData.student.email}"
                      class="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                    >
                      <svg class="-ml-0.5 mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-2M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      Direct Email
                    </a>
                  </div>
                </div>
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    </div>
  {/if}
</div>

<!-- Email Preview Modal -->
{#if showEmailModal && selectedStudentForEmail}
  <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity z-50" onclick={closeEmailModal}></div>
  <div class="fixed inset-0 z-50 overflow-y-auto">
    <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
      <div class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-2xl" onclick={(e) => e.stopPropagation()}>
        <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
          <div class="sm:flex sm:items-start">
            <div class="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-orange-100 sm:mx-0 sm:h-10 sm:w-10">
              <svg class="h-6 w-6 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div class="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
              <h3 class="text-lg font-semibold leading-6 text-gray-900">
                Follow-up Email to {selectedStudentForEmail.student.name}
              </h3>
              <div class="mt-2">
                <p class="text-sm text-gray-500 mb-4">
                  Sending to: {selectedStudentForEmail.student.email}
                </p>
                
                <!-- Student Summary -->
                <div class="bg-gray-50 rounded-lg p-3 mb-4">
                  <h4 class="text-sm font-medium text-gray-700 mb-2">Missing Assignments Summary:</h4>
                  <div class="space-y-1">
                    {#each selectedStudentForEmail.missingAssignments.slice(0, 3) as assignment}
                      <div class="text-xs text-gray-600">
                        • {assignment.title} ({assignment.courseCode}) - {assignment.daysOverdue} days overdue
                      </div>
                    {/each}
                    {#if selectedStudentForEmail.missingAssignments.length > 3}
                      <div class="text-xs text-gray-500">
                        +{selectedStudentForEmail.missingAssignments.length - 3} more assignments
                      </div>
                    {/if}
                  </div>
                </div>

                <!-- Email Content -->
                <div class="mt-4">
                  <label for="email-content" class="block text-sm font-medium text-gray-700 mb-2">
                    Email Content:
                  </label>
                  
                  {#if isGeneratingEmail}
                    <div class="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg">
                      <div class="text-center">
                        <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-orange-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span class="text-sm text-gray-500">Generating personalized email...</span>
                      </div>
                    </div>
                  {:else if emailGenerationError}
                    <div class="bg-red-50 border border-red-200 rounded-md p-3 mb-3">
                      <div class="flex">
                        <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clip-rule="evenodd" />
                        </svg>
                        <div class="ml-3">
                          <p class="text-sm text-red-800">{emailGenerationError}</p>
                        </div>
                      </div>
                    </div>
                    <button 
                      onclick={generateEmail}
                      class="mb-3 inline-flex items-center rounded-md bg-orange-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-orange-700"
                    >
                      Retry Generation
                    </button>
                  {/if}
                  
                  <textarea 
                    id="email-content"
                    bind:value={emailContent}
                    rows="8"
                    class="block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm"
                    placeholder="Email content will appear here..."
                  ></textarea>
                  
                  <div class="mt-2 flex justify-between items-center">
                    <button 
                      onclick={generateEmail}
                      disabled={isGeneratingEmail}
                      class="text-sm text-orange-600 hover:text-orange-700 disabled:opacity-50"
                    >
                      {isGeneratingEmail ? 'Generating...' : 'Regenerate Email'}
                    </button>
                    <span class="text-xs text-gray-500">
                      {emailContent.length} characters
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
          <button 
            onclick={sendEmail}
            disabled={!emailContent.trim() || isGeneratingEmail}
            class="inline-flex w-full justify-center rounded-md bg-orange-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed sm:ml-3 sm:w-auto"
          >
            Send Email
          </button>
          <button 
            onclick={closeEmailModal}
            class="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}