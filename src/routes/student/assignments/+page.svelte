<script lang="ts">
  import type { PageData } from './$types';
  import { goto } from '$app/navigation';
  
  let { data }: { data: PageData } = $props();

  function updateFilters() {
    const params = new URLSearchParams();
    if (selectedCourse) params.set('course', selectedCourse);
    if (selectedStatus !== 'all') params.set('status', selectedStatus);
    goto(`?${params.toString()}`, { replaceState: true });
  }

  let selectedCourse = $state(data.filters.course || '');
  let selectedStatus = $state(data.filters.status || 'all');

  function formatDate(date: string | Date) {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function formatDateTime(date: string | Date) {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function getDueStatus(dueDate: string | Date) {
    const due = new Date(dueDate);
    const now = new Date();
    const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { text: 'Overdue', color: 'text-red-600', bgColor: 'bg-red-100' };
    if (diffDays === 0) return { text: 'Due today', color: 'text-orange-600', bgColor: 'bg-orange-100' };
    if (diffDays === 1) return { text: 'Due tomorrow', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    if (diffDays <= 7) return { text: `Due in ${diffDays} days`, color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    return { text: `Due ${formatDate(dueDate)}`, color: 'text-gray-600', bgColor: 'bg-gray-100' };
  }

  function getSubmissionStatusBadge(status: string) {
    switch (status) {
      case 'DRAFT':
        return { text: 'Draft', color: 'bg-gray-100 text-gray-800' };
      case 'SUBMITTED':
        return { text: 'Submitted', color: 'bg-blue-100 text-blue-800' };
      case 'GRADED':
        return { text: 'Graded', color: 'bg-green-100 text-green-800' };
      case 'RETURNED':
        return { text: 'Returned', color: 'bg-purple-100 text-purple-800' };
      default:
        return { text: 'Not Started', color: 'bg-red-100 text-red-800' };
    }
  }

  function getScoreColor(score: number, maxScore: number) {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 80) return 'text-blue-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-red-600';
  }

  const statusOptions = [
    { value: 'all', label: 'All Assignments', count: data.stats.total },
    { value: 'pending', label: 'Pending', count: data.stats.pending },
    { value: 'upcoming', label: 'Due Soon', count: data.stats.upcoming },
    { value: 'overdue', label: 'Overdue', count: data.stats.overdue },
    { value: 'submitted', label: 'Submitted', count: data.stats.submitted },
    { value: 'graded', label: 'Graded', count: data.stats.graded }
  ];
</script>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <div class="bg-white shadow-sm border-b">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="py-6">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">My Assignments</h1>
            <p class="text-sm text-gray-600 mt-1">
              View and manage your assignment submissions
            </p>
          </div>
          <div class="flex items-center space-x-4">
            <div class="text-sm text-gray-600">
              {data.assignments.length} assignment{data.assignments.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Statistics Cards -->
    <div class="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
      <div class="bg-white rounded-lg shadow-sm border p-4 text-center">
        <p class="text-2xl font-bold text-gray-900">{data.stats.total}</p>
        <p class="text-xs text-gray-600">Total</p>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-4 text-center">
        <p class="text-2xl font-bold text-orange-600">{data.stats.pending}</p>
        <p class="text-xs text-gray-600">Pending</p>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-4 text-center">
        <p class="text-2xl font-bold text-yellow-600">{data.stats.upcoming}</p>
        <p class="text-xs text-gray-600">Due Soon</p>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-4 text-center">
        <p class="text-2xl font-bold text-red-600">{data.stats.overdue}</p>
        <p class="text-xs text-gray-600">Overdue</p>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-4 text-center">
        <p class="text-2xl font-bold text-blue-600">{data.stats.submitted}</p>
        <p class="text-xs text-gray-600">Submitted</p>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-4 text-center">
        <p class="text-2xl font-bold text-green-600">{data.stats.graded}</p>
        <p class="text-xs text-gray-600">Graded</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-lg shadow-sm border p-6 mb-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div class="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
          <!-- Course Filter -->
          <div>
            <label for="course-filter" class="block text-sm font-medium text-gray-700 mb-1">Course</label>
            <select
              id="course-filter"
              bind:value={selectedCourse}
              onchange={updateFilters}
              class="block rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm"
            >
              <option value="">All Courses</option>
              {#each data.courses as course}
                <option value={course.id}>{course.code} - {course.title}</option>
              {/each}
            </select>
          </div>

          <!-- Status Filter -->
          <div>
            <label for="status-filter" class="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              id="status-filter"
              bind:value={selectedStatus}
              onchange={updateFilters}
              class="block rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm"
            >
              {#each statusOptions as option}
                <option value={option.value}>
                  {option.label} ({option.count})
                </option>
              {/each}
            </select>
          </div>
        </div>

        <div class="text-sm text-gray-600">
          Showing {data.assignments.length} assignment{data.assignments.length !== 1 ? 's' : ''}
        </div>
      </div>
    </div>

    <!-- Assignments List -->
    {#if data.assignments.length === 0}
      <div class="text-center py-12 bg-white rounded-lg shadow-sm border">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">No assignments found</h3>
        <p class="mt-1 text-sm text-gray-500">
          {selectedCourse || selectedStatus !== 'all' ? 'Try adjusting your filters.' : 'Check back later for new assignments.'}
        </p>
      </div>
    {:else}
      <div class="space-y-4">
        {#each data.assignments as assignment}
          <div class="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
            <div class="p-6">
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <!-- Assignment Header -->
                  <div class="flex items-start justify-between mb-3">
                    <div>
                      <h3 class="text-lg font-semibold text-gray-900 mb-1">{assignment.title}</h3>
                      <p class="text-sm text-gray-600 font-medium">
                        {assignment.course.code} - {assignment.course.title}
                      </p>
                    </div>
                    
                    <div class="flex items-center space-x-2">
                      {#if assignment.submissions.length > 0}
                        {@const submission = assignment.submissions[0]}
                        {@const badge = getSubmissionStatusBadge(submission.status)}
                        <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium {badge.color}">
                          {badge.text}
                        </span>
                      {:else}
                        {@const badge = getSubmissionStatusBadge('NOT_STARTED')}
                        <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium {badge.color}">
                          {badge.text}
                        </span>
                      {/if}
                    </div>
                  </div>

                  <!-- Assignment Description -->
                  {#if assignment.description}
                    <p class="text-sm text-gray-700 mb-4 line-clamp-2">{assignment.description}</p>
                  {/if}

                  <!-- Assignment Details -->
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <!-- Due Date -->
                    {#if assignment.dueDate}
                      {@const dueStatus = getDueStatus(assignment.dueDate)}
                      <div class="flex items-center space-x-2">
                        <svg class="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span class="text-xs {dueStatus.color} font-medium">{dueStatus.text}</span>
                      </div>
                    {/if}

                    <!-- Competency -->
                    {#if assignment.competency}
                      <div class="flex items-center space-x-2">
                        <svg class="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                        <span class="text-xs text-gray-600">
                          {assignment.competency.code}: {assignment.competency.title}
                        </span>
                      </div>
                    {/if}

                    <!-- Score -->
                    {#if assignment.submissions.length > 0}
                      {@const submission = assignment.submissions[0]}
                      {#if submission.score !== null && submission.maxScore !== null}
                        <div class="flex items-center space-x-2">
                          <svg class="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                          <span class="text-xs font-medium {getScoreColor(submission.score, submission.maxScore)}">
                            {submission.score}/{submission.maxScore} ({Math.round((submission.score/submission.maxScore)*100)}%)
                          </span>
                        </div>
                      {/if}
                    {/if}
                  </div>

                  <!-- Submission Info -->
                  {#if assignment.submissions.length > 0}
                    {@const submission = assignment.submissions[0]}
                    <div class="text-xs text-gray-500 space-y-1">
                      {#if submission.submittedAt}
                        <p>Submitted: {formatDateTime(submission.submittedAt)}</p>
                      {/if}
                      {#if submission.gradedAt}
                        <p>Graded: {formatDateTime(submission.gradedAt)}</p>
                      {/if}
                      {#if submission.feedback}
                        <p class="text-gray-700 mt-2 p-2 bg-blue-50 rounded">
                          <strong>Feedback:</strong> {submission.feedback}
                        </p>
                      {/if}
                    </div>
                  {/if}
                </div>

                <!-- Actions -->
                <div class="ml-6 flex flex-col space-y-2">
                  <a
                    href="/student/assignments/{assignment.id}"
                    class="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 text-center"
                  >
                    {assignment.submissions.length > 0 ? 'View Submission' : 'Start Assignment'}
                  </a>
                  
                  {#if assignment.submissions.length > 0 && assignment.submissions[0].status === 'DRAFT'}
                    <span class="text-xs text-orange-600 text-center">Draft saved</span>
                  {/if}
                </div>
              </div>
            </div>
          </div>
        {/each}
      </div>
    {/if}
  </div>
</div>