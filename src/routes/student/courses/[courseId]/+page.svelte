<script lang="ts">
  import type { PageData } from './$types';
  
  let { data }: { data: PageData } = $props();

  let activeTab = $state('content');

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

  function getSubmissionStatusColor(status: string) {
    switch (status) {
      case 'SUBMITTED': return 'text-blue-600';
      case 'GRADED': return 'text-green-600';
      case 'RETURNED': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  }

  function getScoreColor(score: number, maxScore: number) {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 80) return 'text-blue-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-red-600';
  }

  function switchTab(tab: string) {
    activeTab = tab;
  }
</script>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <div class="bg-white shadow-sm border-b">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="py-6">
        <nav class="flex items-center space-x-2 text-sm text-gray-600 mb-4">
          <a href="/student" class="hover:text-blue-600">Dashboard</a>
          <span>/</span>
          <a href="/student/courses" class="hover:text-blue-600">Courses</a>
          <span>/</span>
          <span class="text-gray-900">{data.course.code}</span>
        </nav>

        <div class="flex items-start justify-between">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">{data.course.title}</h1>
            <p class="text-lg text-gray-600 font-medium">{data.course.code}</p>
            {#if data.course.description}
              <p class="text-sm text-gray-700 mt-2 max-w-3xl">{data.course.description}</p>
            {/if}
          </div>
          <div class="text-right">
            <div class="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
              {Math.round(data.stats.completionRate)}% Complete
            </div>
          </div>
        </div>

        <!-- Instructor Info -->
        <div class="mt-4 flex items-center space-x-3">
          <div class="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
            <svg class="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" />
            </svg>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-900">{data.course.instructor.name || 'Instructor'}</p>
            <p class="text-xs text-gray-500">{data.course.instructor.email}</p>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Quick Stats -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div class="bg-white rounded-lg shadow-sm border p-4">
        <div class="flex items-center">
          <div class="p-2 bg-blue-100 rounded-lg">
            <svg class="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-2xl font-bold text-gray-900">{data.stats.completedAssignments}/{data.stats.totalAssignments}</p>
            <p class="text-sm text-gray-600">Assignments</p>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-sm border p-4">
        <div class="flex items-center">
          <div class="p-2 bg-green-100 rounded-lg">
            <svg class="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-2xl font-bold text-gray-900">
              {data.stats.averageScore > 0 ? Math.round(data.stats.averageScore) + '%' : 'N/A'}
            </p>
            <p class="text-sm text-gray-600">Average Score</p>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-sm border p-4">
        <div class="flex items-center">
          <div class="p-2 bg-purple-100 rounded-lg">
            <svg class="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-2xl font-bold text-gray-900">{data.course._count.content}</p>
            <p class="text-sm text-gray-600">Content Items</p>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-sm border p-4">
        <div class="flex items-center">
          <div class="p-2 bg-orange-100 rounded-lg">
            <svg class="w-6 h-6 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-2xl font-bold text-gray-900">{data.upcomingAssignments.length}</p>
            <p class="text-sm text-gray-600">Upcoming</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab Navigation -->
    <div class="bg-white rounded-lg shadow-sm border mb-6">
      <div class="border-b border-gray-200">
        <nav class="-mb-px flex space-x-8 px-6" aria-label="Tabs">
          <button
            onclick={() => switchTab('content')}
            class="py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap {activeTab === 'content' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}"
          >
            Course Content
          </button>
          <button
            onclick={() => switchTab('assignments')}
            class="py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap {activeTab === 'assignments' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}"
          >
            Assignments ({data.course.assignments.length})
          </button>
          <button
            onclick={() => switchTab('progress')}
            class="py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap {activeTab === 'progress' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}"
          >
            My Progress
          </button>
        </nav>
      </div>

      <div class="p-6">
        {#if activeTab === 'content'}
          <!-- Course Content -->
          {#if data.course.modules.length > 0}
            <!-- Organized by Modules -->
            <div class="space-y-6">
              {#each data.course.modules as module}
                <div class="border border-gray-200 rounded-lg p-4">
                  <h3 class="text-lg font-medium text-gray-900 mb-2">{module.title}</h3>
                  {#if module.description}
                    <p class="text-sm text-gray-600 mb-4">{module.description}</p>
                  {/if}
                  
                  {#if module.contents.length > 0}
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {#each module.contents as moduleContent}
                        {#if moduleContent.content}
                          <div class="bg-white border rounded-lg p-4 hover:shadow-sm transition-shadow">
                            <div class="flex items-start justify-between mb-2">
                              <div class="flex items-center space-x-2">
                                <span class="text-lg">{getContentTypeIcon(moduleContent.content.type)}</span>
                                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium {getContentTypeColor(moduleContent.content.type)}">
                                  {moduleContent.content.type.toLowerCase()}
                                </span>
                              </div>
                            </div>
                            <h4 class="text-sm font-medium text-gray-900 mb-2">{moduleContent.content.title}</h4>
                            {#if moduleContent.content.description}
                              <p class="text-xs text-gray-600 mb-3 line-clamp-2">{moduleContent.content.description}</p>
                            {/if}
                            <div class="flex justify-between items-center text-xs text-gray-500 mb-3">
                              <span>By {moduleContent.content.createdBy.name}</span>
                            </div>
                            <a
                              href="/content/{moduleContent.content.id}"
                              class="block w-full text-center bg-blue-600 text-white py-2 rounded text-sm hover:bg-blue-700"
                            >
                              View Content
                            </a>
                          </div>
                        {/if}
                      {/each}
                    </div>
                  {:else}
                    <p class="text-sm text-gray-500 italic">No content added to this module yet.</p>
                  {/if}
                </div>
              {/each}
            </div>
          {:else if data.course.content.length > 0}
            <!-- All Content (No Modules) -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {#each data.course.content as content}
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
                  
                  <div class="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <span>By {content.createdBy.name}</span>
                    <span>{formatDate(content.createdAt)}</span>
                  </div>
                  
                  <a
                    href="/content/{content.id}"
                    class="block w-full text-center bg-blue-600 text-white py-2 rounded text-sm hover:bg-blue-700"
                  >
                    View Content
                  </a>
                </div>
              {/each}
            </div>
          {:else}
            <div class="text-center py-8">
              <p class="text-gray-500">No course content available yet.</p>
            </div>
          {/if}

        {:else if activeTab === 'assignments'}
          <!-- Assignments -->
          {#if data.course.assignments.length === 0}
            <div class="text-center py-8">
              <p class="text-gray-500">No assignments available yet.</p>
            </div>
          {:else}
            <div class="space-y-4">
              {#each data.course.assignments as assignment}
                <div class="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                  <div class="flex items-start justify-between">
                    <div class="flex-1">
                      <h4 class="text-lg font-medium text-gray-900 mb-2">{assignment.title}</h4>
                      {#if assignment.description}
                        <p class="text-sm text-gray-700 mb-3">{assignment.description}</p>
                      {/if}
                      
                      <div class="flex items-center space-x-4 text-xs text-gray-600 mb-3">
                        {#if assignment.dueDate}
                          <span class="flex items-center">
                            <svg class="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Due: {formatDateTime(assignment.dueDate)}
                          </span>
                        {/if}
                        {#if assignment.competency}
                          <span class="flex items-center">
                            <svg class="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                            </svg>
                            {assignment.competency.code}: {assignment.competency.title}
                          </span>
                        {/if}
                      </div>

                      {#if assignment.submissions.length > 0}
                        {@const submission = assignment.submissions[0]}
                        <div class="flex items-center space-x-3 text-sm">
                          <span class="font-medium {getSubmissionStatusColor(submission.status)}">
                            {submission.status.toLowerCase()}
                          </span>
                          {#if submission.score !== null && submission.maxScore !== null}
                            <span class="font-medium {getScoreColor(submission.score, submission.maxScore)}">
                              {submission.score}/{submission.maxScore} ({Math.round((submission.score/submission.maxScore)*100)}%)
                            </span>
                          {/if}
                          {#if submission.submittedAt}
                            <span class="text-gray-500">
                              Submitted: {formatDateTime(submission.submittedAt)}
                            </span>
                          {/if}
                        </div>
                      {:else}
                        <span class="text-sm text-red-600 font-medium">Not submitted</span>
                      {/if}
                    </div>

                    <div class="ml-4 flex space-x-2">
                      <a
                        href="/student/assignments/{assignment.id}"
                        class="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700"
                      >
                        {assignment.submissions.length > 0 ? 'View Submission' : 'Submit'}
                      </a>
                    </div>
                  </div>
                </div>
              {/each}
            </div>
          {/if}

        {:else if activeTab === 'progress'}
          <!-- Progress Tab -->
          <div class="space-y-6">
            <!-- Overall Progress -->
            <div class="bg-gray-50 rounded-lg p-6">
              <h3 class="text-lg font-medium text-gray-900 mb-4">Course Progress</h3>
              <div class="mb-4">
                <div class="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Overall Completion</span>
                  <span>{Math.round(data.stats.completionRate)}%</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-3">
                  <div class="bg-blue-500 h-3 rounded-full" style="width: {data.stats.completionRate}%"></div>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p class="text-2xl font-bold text-gray-900">{data.stats.completedAssignments}</p>
                  <p class="text-sm text-gray-600">Completed</p>
                </div>
                <div>
                  <p class="text-2xl font-bold text-gray-900">{data.stats.totalAssignments - data.stats.completedAssignments}</p>
                  <p class="text-sm text-gray-600">Remaining</p>
                </div>
              </div>
            </div>

            <!-- Upcoming Assignments -->
            {#if data.upcomingAssignments.length > 0}
              <div class="bg-white border rounded-lg p-6">
                <h3 class="text-lg font-medium text-gray-900 mb-4">Upcoming Assignments</h3>
                <div class="space-y-3">
                  {#each data.upcomingAssignments as assignment}
                    <div class="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                      <div>
                        <p class="font-medium text-gray-900">{assignment.title}</p>
                        <p class="text-sm text-gray-600">Due: {formatDateTime(assignment.dueDate!)}</p>
                      </div>
                      <a
                        href="/student/assignments/{assignment.id}"
                        class="px-3 py-1 bg-yellow-600 text-white text-sm rounded hover:bg-yellow-700"
                      >
                        Work on it
                      </a>
                    </div>
                  {/each}
                </div>
              </div>
            {/if}

            <!-- Recent Feedback -->
            {#if data.recentFeedback.length > 0}
              <div class="bg-white border rounded-lg p-6">
                <h3 class="text-lg font-medium text-gray-900 mb-4">Recent Feedback</h3>
                <div class="space-y-4">
                  {#each data.recentFeedback as assignment}
                    {@const submission = assignment.submissions[0]}
                    <div class="border-l-4 border-green-400 pl-4">
                      <div class="flex items-center justify-between mb-2">
                        <h4 class="font-medium text-gray-900">{assignment.title}</h4>
                        {#if submission.score !== null && submission.maxScore !== null}
                          <span class="font-bold {getScoreColor(submission.score, submission.maxScore)}">
                            {submission.score}/{submission.maxScore} ({Math.round((submission.score/submission.maxScore)*100)}%)
                          </span>
                        {/if}
                      </div>
                      <p class="text-sm text-gray-700 mb-2">{submission.feedback}</p>
                      <p class="text-xs text-gray-500">Graded: {formatDateTime(submission.gradedAt!)}</p>
                    </div>
                  {/each}
                </div>
              </div>
            {/if}
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>