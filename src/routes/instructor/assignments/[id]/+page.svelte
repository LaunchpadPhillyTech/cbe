<script lang="ts">
  import type { PageData } from './$types';
  
  let { data }: { data: PageData } = $props();
  
  function getSkillLevelBadgeColor(level: number) {
    switch (level) {
      case 1: return 'bg-green-100 text-green-800';
      case 2: return 'bg-yellow-100 text-yellow-800';
      case 3: return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  function getSubmissionStatusColor(status: string) {
    switch (status) {
      case 'SUBMITTED': return 'bg-blue-100 text-blue-800';
      case 'GRADED': return 'bg-green-100 text-green-800';
      case 'RETURNED': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  function formatDate(dateInput: string | Date | null) {
    if (!dateInput) return 'Not set';
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
</script>

<div class="px-4 py-6 sm:px-0">
  <!-- Header with Breadcrumb -->
  <div class="mb-8">
    <nav class="mb-4" aria-label="Breadcrumb">
      <ol class="flex items-center space-x-2 text-sm text-gray-500">
        <li>
          <a href="/instructor/assignments" class="text-purple-600 hover:text-purple-500">
            Assignments
          </a>
        </li>
        <li>
          <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd" />
          </svg>
        </li>
        <li class="text-gray-900">{data.assignment.title}</li>
      </ol>
    </nav>

    <div class="md:flex md:items-center md:justify-between">
      <div class="min-w-0 flex-1">
        <div class="flex items-center space-x-3 mb-2">
          <h1 class="text-3xl font-bold leading-7 text-gray-900 sm:truncate sm:text-4xl sm:tracking-tight">
            {data.assignment.title}
          </h1>
          {#if data.assignment.isPublished}
            <span class="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
              Published
            </span>
          {:else}
            <span class="inline-flex items-center rounded-full bg-yellow-100 px-3 py-1 text-sm font-medium text-yellow-700">
              Draft
            </span>
          {/if}
        </div>
        <div class="flex items-center space-x-4 text-sm text-gray-500">
          <span>{data.assignment.course.code} - {data.assignment.course.title}</span>
          <span>•</span>
          <span>Due: {formatDate(data.assignment.dueDate)}</span>
          <span>•</span>
          <span>Created: {formatDate(data.assignment.createdAt)}</span>
        </div>
      </div>
      <div class="mt-4 flex space-x-3 md:ml-4 md:mt-0">
        <a 
          href="/instructor/assignments/{data.assignment.id}/edit"
          class="inline-flex items-center rounded-md bg-purple-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600"
        >
          <svg class="-ml-0.5 mr-1.5 h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="m2.695 14.762-1.262 3.155a.5.5 0 0 0 .65.65l3.155-1.262a4 4 0 0 0 1.343-.886L17.5 5.501a2.121 2.121 0 0 0-3-3L3.58 13.419a4 4 0 0 0-.885 1.343Z" />
          </svg>
          Edit Assignment
        </a>
        <a 
          href="/instructor/assignments"
          class="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
        >
          Back to Assignments
        </a>
      </div>
    </div>
  </div>

  <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
    <!-- Main Content Area -->
    <div class="lg:col-span-2 space-y-6">
      <!-- Assignment Details -->
      <div class="bg-white shadow sm:rounded-lg">
        <div class="px-4 py-5 sm:p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Assignment Details</h3>
          
          {#if data.assignment.description}
            <div class="mb-4">
              <dt class="text-sm font-medium text-gray-500">Description</dt>
              <dd class="mt-1 text-sm text-gray-900">{data.assignment.description}</dd>
            </div>
          {/if}

          <!-- Competency Information -->
          {#if data.assignment.skill}
            <div class="mb-4">
              <dt class="text-sm font-medium text-gray-500">Competency Indicator</dt>
              <dd class="mt-1">
                <div class="flex items-center space-x-2">
                  <span class="inline-flex items-center rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700 ring-1 ring-inset ring-gray-700/10">
                    {data.assignment.skill.code}
                  </span>
                  <span class="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium {getSkillLevelBadgeColor(data.assignment.skill.level)}">
                    Level {data.assignment.skill.level}
                  </span>
                </div>
                <p class="mt-1 text-sm font-medium text-gray-900">{data.assignment.skill.title}</p>
                <p class="text-xs text-gray-600 mt-1"><strong>Indicator:</strong> {data.assignment.skill.indicator}</p>
                <p class="text-xs text-gray-500 mt-1"><strong>Assessment:</strong> {data.assignment.skill.assessment}</p>
              </dd>
            </div>
          {/if}

          {#if data.assignment.competency}
            <div class="mb-4">
              <dt class="text-sm font-medium text-gray-500">Competency</dt>
              <dd class="mt-1">
                <div class="flex items-center space-x-2">
                  <span class="inline-flex items-center rounded-md bg-purple-50 px-2 py-1 text-xs font-medium text-purple-700 ring-1 ring-inset ring-purple-700/10">
                    {data.assignment.competency.code}
                  </span>
                  {#if data.assignment.competency.domain}
                    <span class="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                      {data.assignment.competency.domain.code}
                    </span>
                  {/if}
                </div>
                <p class="mt-1 text-sm font-medium text-gray-900">{data.assignment.competency.title}</p>
                {#if data.assignment.competency.domain}
                  <p class="text-xs text-gray-600 mt-1"><strong>Domain:</strong> {data.assignment.competency.domain.title}</p>
                {/if}
              </dd>
            </div>
          {/if}

          <!-- Targeting Information -->
          <div class="mb-4">
            <dt class="text-sm font-medium text-gray-500">Student Targeting</dt>
            <dd class="mt-1">
              {#if data.assignment.targetingMode === 'ALL_ENROLLED'}
                <div class="flex items-center space-x-2">
                  <span class="inline-flex items-center rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
                    All Students
                  </span>
                  <span class="text-sm text-gray-600">
                    ({data.assignment.course.enrollments.length} enrolled students)
                  </span>
                </div>
              {:else}
                <div class="space-y-2">
                  <div class="flex items-center space-x-2">
                    <span class="inline-flex items-center rounded-full bg-purple-100 px-2 py-1 text-xs font-medium text-purple-700">
                      Specific Students
                    </span>
                    <span class="text-sm text-gray-600">
                      ({data.assignment.targets.length} selected)
                    </span>
                  </div>
                  <div class="mt-2">
                    <p class="text-xs font-medium text-gray-700 mb-1">Targeted Students:</p>
                    <div class="space-y-1">
                      {#each data.assignment.targets as target}
                        <div class="text-xs text-gray-600">
                          • {target.student.name || 'Unnamed Student'} ({target.student.email})
                        </div>
                      {/each}
                    </div>
                  </div>
                </div>
              {/if}
            </dd>
          </div>
        </div>
      </div>

      <!-- Assignment Instructions -->
      <div class="bg-white shadow sm:rounded-lg">
        <div class="px-4 py-5 sm:p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Assignment Instructions</h3>
          <div class="prose prose-sm max-w-none bg-gray-50 p-4 rounded-lg">
            <pre class="whitespace-pre-wrap font-sans text-sm">{data.assignment.instructions}</pre>
          </div>
        </div>
      </div>

      <!-- Quiz Information -->
      {#if data.assignment.quizzes.length > 0}
        <div class="bg-white shadow sm:rounded-lg">
          <div class="px-4 py-5 sm:p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Interactive Quiz</h3>
            {#each data.assignment.quizzes as quiz}
              <div class="border border-blue-200 rounded-lg p-4 bg-blue-50">
                <div class="flex items-center justify-between mb-2">
                  <h4 class="text-sm font-medium text-blue-900">{quiz.title}</h4>
                  <span class="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium {quiz.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}">
                    {quiz.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                {#if data.quizStats}
                  <div class="grid grid-cols-2 gap-4 text-xs text-blue-700">
                    <div>
                      <span class="font-medium">Total Attempts:</span> {data.quizStats.totalAttempts}
                    </div>
                    <div>
                      <span class="font-medium">Completed:</span> {data.quizStats.completedAttempts}
                    </div>
                    <div>
                      <span class="font-medium">Average Score:</span> {data.quizStats.averageScore}
                    </div>
                    <div>
                      <span class="font-medium">Average %:</span> {Math.round(data.quizStats.averagePercentage)}%
                    </div>
                  </div>
                {/if}
              </div>
            {/each}
          </div>
        </div>
      {/if}
    </div>

    <!-- Sidebar -->
    <div class="space-y-6">
      <!-- Submission Statistics -->
      <div class="bg-white shadow sm:rounded-lg">
        <div class="px-4 py-5 sm:p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Submission Statistics</h3>
          <dl class="space-y-3">
            <div>
              <dt class="text-sm font-medium text-gray-500">Total Students</dt>
              <dd class="mt-1 text-2xl font-semibold text-gray-900">{data.submissionStats.totalStudents}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Submissions</dt>
              <dd class="mt-1 text-2xl font-semibold text-gray-900">{data.submissionStats.total}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Submitted</dt>
              <dd class="mt-1 text-2xl font-semibold text-green-600">{data.submissionStats.submitted}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Graded</dt>
              <dd class="mt-1 text-2xl font-semibold text-blue-600">{data.submissionStats.graded}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Submission Rate</dt>
              <dd class="mt-1 text-2xl font-semibold text-purple-600">{Math.round(data.submissionStats.submissionRate)}%</dd>
            </div>
          </dl>
        </div>
      </div>

      <!-- Recent Submissions -->
      {#if data.assignment.submissions.length > 0}
        <div class="bg-white shadow sm:rounded-lg">
          <div class="px-4 py-5 sm:p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Recent Submissions</h3>
            <div class="space-y-3">
              {#each data.assignment.submissions.slice(0, 5) as submission}
                <div class="flex items-center justify-between">
                  <div class="min-w-0 flex-1">
                    <p class="text-sm font-medium text-gray-900">
                      {submission.student.name || 'Unnamed Student'}
                    </p>
                    <p class="text-xs text-gray-500">
                      {formatDate(submission.submittedAt)}
                    </p>
                  </div>
                  <div class="flex items-center space-x-2">
                    {#if submission.score !== null && submission.maxScore !== null}
                      <span class="text-xs text-gray-600">
                        {submission.score}/{submission.maxScore}
                      </span>
                    {/if}
                    <span class="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium {getSubmissionStatusColor(submission.status)}">
                      {submission.status}
                    </span>
                  </div>
                </div>
              {/each}
              {#if data.assignment.submissions.length > 5}
                <div class="text-center pt-2">
                  <span class="text-xs text-gray-500">
                    and {data.assignment.submissions.length - 5} more...
                  </span>
                </div>
              {/if}
            </div>
          </div>
        </div>
      {/if}

      <!-- Grading Actions -->
      <div class="bg-white shadow sm:rounded-lg">
        <div class="px-4 py-5 sm:p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Grading</h3>
          
          <div class="space-y-3">
            {#if data.submissionStats.submitted > 0}
              <a 
                href="/instructor/grading?assignment={data.assignment.id}"
                class="inline-flex w-full items-center justify-center rounded-md bg-purple-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-700"
              >
                <svg class="-ml-0.5 mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
                Grade Submissions ({data.submissionStats.submitted - data.submissionStats.graded} pending)
              </a>
              
              <a 
                href="/instructor/grading?assignment={data.assignment.id}&status=GRADED"
                class="inline-flex w-full items-center justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
              >
                <svg class="-ml-0.5 mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                View Graded ({data.submissionStats.graded})
              </a>
            {:else}
              <div class="text-center py-4">
                <svg class="mx-auto h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p class="mt-2 text-sm text-gray-500">No submissions to grade yet</p>
              </div>
            {/if}
          </div>
        </div>
      </div>

      <!-- Assignment Settings -->
      <div class="bg-white shadow sm:rounded-lg">
        <div class="px-4 py-5 sm:p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Settings</h3>
          <dl class="space-y-3 text-sm">
            <div>
              <dt class="font-medium text-gray-500">Late Submissions</dt>
              <dd class="mt-1 text-gray-900">
                {data.assignment.allowLateSubmissions ? 'Allowed' : 'Not Allowed'}
              </dd>
            </div>
            <div>
              <dt class="font-medium text-gray-500">Created By</dt>
              <dd class="mt-1 text-gray-900">
                {data.assignment.createdBy.name || data.assignment.createdBy.email}
              </dd>
            </div>
            <div>
              <dt class="font-medium text-gray-500">Last Updated</dt>
              <dd class="mt-1 text-gray-900">
                {formatDate(data.assignment.updatedAt)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  </div>
</div>