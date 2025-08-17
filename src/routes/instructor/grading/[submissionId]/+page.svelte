<script lang="ts">
  import type { PageData, ActionData } from './$types';
  import { enhance } from '$app/forms';
  
  let { data, form }: { data: PageData; form: ActionData } = $props();
  
  // Grading form state
  let score = $state(data.submission.score || 0);
  let maxScore = $state(data.submission.maxScore || 100);
  let feedback = $state(data.submission.feedback || '');
  let status = $state(data.submission.status);
  let isSubmitting = $state(false);
  
  // UI state
  let showStudentHistory = $state(false);
  let activeTab = $state('submission'); // 'submission', 'rubric', 'history'
  
  function getStatusColor(status: string) {
    switch (status) {
      case 'SUBMITTED': return 'bg-blue-100 text-blue-800';
      case 'GRADED': return 'bg-green-100 text-green-800';
      case 'RETURNED': return 'bg-purple-100 text-purple-800';
      case 'DRAFT': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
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
  
  function getScoreColor(score: number, maxScore: number) {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 80) return 'text-blue-600';
    if (percentage >= 70) return 'text-yellow-600';
    if (percentage >= 60) return 'text-orange-600';
    return 'text-red-600';
  }
  
  function getLetterGrade(score: number, maxScore: number) {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 97) return 'A+';
    if (percentage >= 93) return 'A';
    if (percentage >= 90) return 'A-';
    if (percentage >= 87) return 'B+';
    if (percentage >= 83) return 'B';
    if (percentage >= 80) return 'B-';
    if (percentage >= 77) return 'C+';
    if (percentage >= 73) return 'C';
    if (percentage >= 70) return 'C-';
    if (percentage >= 67) return 'D+';
    if (percentage >= 63) return 'D';
    if (percentage >= 60) return 'D-';
    return 'F';
  }
  
  // Calculate percentage for display
  let percentage = $derived(maxScore > 0 ? Math.round((score / maxScore) * 100) : 0);
  
  // Show success message if form was submitted successfully
  $effect(() => {
    if (form?.success) {
      alert(form.message);
    }
  });
</script>

<div class="px-4 py-6 sm:px-0">
  <!-- Header with Breadcrumb -->
  <div class="mb-8">
    <nav class="mb-4" aria-label="Breadcrumb">
      <ol class="flex items-center space-x-2 text-sm text-gray-500">
        <li>
          <a href="/instructor/grading" class="text-purple-600 hover:text-purple-500">
            Grading
          </a>
        </li>
        <li>
          <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd" />
          </svg>
        </li>
        <li class="text-gray-900">{data.submission.student.name || 'Unnamed Student'}</li>
      </ol>
    </nav>

    <div class="md:flex md:items-start md:justify-between">
      <div class="min-w-0 flex-1">
        <div class="flex items-center space-x-3 mb-2">
          <h1 class="text-3xl font-bold leading-7 text-gray-900 sm:truncate sm:text-4xl sm:tracking-tight">
            {data.submission.assignment.title}
          </h1>
          <span class="inline-flex items-center rounded-full px-3 py-1 text-sm font-medium {getStatusColor(data.submission.status)}">
            {data.submission.status}
          </span>
        </div>
        
        <div class="space-y-1">
          <div class="flex items-center space-x-4 text-sm text-gray-500">
            <span class="font-medium">{data.submission.student.name || 'Unnamed Student'}</span>
            <span>•</span>
            <span>{data.submission.student.email}</span>
            <span>•</span>
            <span>{data.submission.assignment.course.code}</span>
          </div>
          
          <div class="flex items-center space-x-4 text-sm text-gray-500">
            <span>Submitted: {formatDate(data.submission.submittedAt)}</span>
            {#if data.submission.gradedAt}
              <span>•</span>
              <span>Graded: {formatDate(data.submission.gradedAt)}</span>
            {/if}
          </div>
        </div>
      </div>
      
      <div class="mt-4 flex space-x-3 md:ml-4 md:mt-0">
        <a 
          href="/instructor/grading"
          class="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
        >
          ← Back to Grading
        </a>
      </div>
    </div>
  </div>

  <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
    <!-- Main Content Area -->
    <div class="lg:col-span-2 space-y-6">
      <!-- Tab Navigation -->
      <div class="border-b border-gray-200">
        <nav class="-mb-px flex space-x-8">
          <button
            onclick={() => activeTab = 'submission'}
            class="py-2 px-1 border-b-2 font-medium text-sm {activeTab === 'submission' ? 'border-purple-500 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}"
          >
            Submission
          </button>
          {#if data.submission.assignment.skill}
            <button
              onclick={() => activeTab = 'rubric'}
              class="py-2 px-1 border-b-2 font-medium text-sm {activeTab === 'rubric' ? 'border-purple-500 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}"
            >
              Assessment Criteria
            </button>
          {/if}
          <button
            onclick={() => activeTab = 'history'}
            class="py-2 px-1 border-b-2 font-medium text-sm {activeTab === 'history' ? 'border-purple-500 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}"
          >
            Student History
          </button>
        </nav>
      </div>

      <!-- Tab Content -->
      {#if activeTab === 'submission'}
        <!-- Student Submission -->
        <div class="bg-white shadow sm:rounded-lg">
          <div class="px-4 py-5 sm:p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Student Submission</h3>
            
            <div class="prose prose-sm max-w-none bg-gray-50 p-4 rounded-lg border">
              <div class="whitespace-pre-wrap font-sans text-sm">{data.submission.content}</div>
            </div>
            
            {#if data.submission.fileUrls && data.submission.fileUrls.length > 0}
              <div class="mt-4">
                <h4 class="text-sm font-medium text-gray-900 mb-2">Attached Files</h4>
                <div class="space-y-2">
                  {#each data.submission.fileUrls as fileUrl}
                    <div class="flex items-center space-x-2">
                      <svg class="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                      </svg>
                      <a href={fileUrl} target="_blank" class="text-sm text-purple-600 hover:text-purple-500">
                        {fileUrl.split('/').pop()}
                      </a>
                    </div>
                  {/each}
                </div>
              </div>
            {/if}
          </div>
        </div>
      {:else if activeTab === 'rubric' && data.submission.assignment.skill}
        <!-- Assessment Criteria -->
        <div class="bg-white shadow sm:rounded-lg">
          <div class="px-4 py-5 sm:p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Assessment Criteria</h3>
            
            <div class="space-y-4">
              <div>
                <div class="flex items-center space-x-2 mb-2">
                  <span class="inline-flex items-center rounded-md bg-gray-100 px-2 py-1 text-sm font-medium text-gray-700">
                    {data.submission.assignment.skill.code}
                  </span>
                  <span class="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium {getSkillLevelBadgeColor(data.submission.assignment.skill.level)}">
                    Level {data.submission.assignment.skill.level}
                  </span>
                </div>
                <h4 class="font-medium text-gray-900">{data.submission.assignment.skill.title}</h4>
              </div>
              
              <div class="bg-blue-50 rounded-lg p-4">
                <h5 class="text-sm font-medium text-blue-900 mb-2">Learning Indicator</h5>
                <p class="text-sm text-blue-800">{data.submission.assignment.skill.indicator}</p>
              </div>
              
              <div class="bg-green-50 rounded-lg p-4">
                <h5 class="text-sm font-medium text-green-900 mb-2">Assessment Criteria</h5>
                <p class="text-sm text-green-800">{data.submission.assignment.skill.assessment}</p>
              </div>
            </div>
          </div>
        </div>
      {:else if activeTab === 'history'}
        <!-- Student History -->
        <div class="bg-white shadow sm:rounded-lg">
          <div class="px-4 py-5 sm:p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">
              Recent Submissions from {data.submission.student.name || 'This Student'}
            </h3>
            
            {#if data.studentSubmissionHistory.length === 0}
              <p class="text-sm text-gray-500">No other submissions from this student.</p>
            {:else}
              <div class="space-y-3">
                {#each data.studentSubmissionHistory as historySubmission}
                  <div class="border border-gray-200 rounded-lg p-3">
                    <div class="flex items-center justify-between mb-2">
                      <h4 class="text-sm font-medium text-gray-900">
                        {historySubmission.assignment.title}
                      </h4>
                      <span class="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium {getStatusColor(historySubmission.status)}">
                        {historySubmission.status}
                      </span>
                    </div>
                    <div class="flex items-center space-x-4 text-xs text-gray-500">
                      <span>{historySubmission.assignment.course.code}</span>
                      <span>•</span>
                      <span>Submitted {formatDate(historySubmission.submittedAt)}</span>
                      {#if historySubmission.score !== null && historySubmission.maxScore !== null}
                        <span>•</span>
                        <span class={getScoreColor(historySubmission.score, historySubmission.maxScore)}>
                          {historySubmission.score}/{historySubmission.maxScore} 
                          ({Math.round((historySubmission.score / historySubmission.maxScore) * 100)}%)
                        </span>
                      {/if}
                    </div>
                  </div>
                {/each}
              </div>
            {/if}
          </div>
        </div>
      {/if}
    </div>

    <!-- Sidebar -->
    <div class="space-y-6">
      <!-- Current Grade -->
      {#if data.submission.score !== null && data.submission.maxScore !== null}
        <div class="bg-white shadow sm:rounded-lg">
          <div class="px-4 py-5 sm:p-6 text-center">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Current Grade</h3>
            <div class="text-4xl font-bold {getScoreColor(data.submission.score, data.submission.maxScore)} mb-2">
              {percentage}%
            </div>
            <div class="text-sm text-gray-500 mb-2">
              {data.submission.score} / {data.submission.maxScore} points
            </div>
            <div class="text-lg font-medium text-gray-900">
              {getLetterGrade(data.submission.score, data.submission.maxScore)}
            </div>
          </div>
        </div>
      {/if}

      <!-- Grading Form -->
      <div class="bg-white shadow sm:rounded-lg">
        <div class="px-4 py-5 sm:p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Grade Submission</h3>
          
          <form method="POST" action="?/updateGrade" use:enhance={() => {
            isSubmitting = true;
            return ({ update }) => {
              isSubmitting = false;
              update();
            };
          }}>
            <div class="space-y-4">
              <!-- Score -->
              <div>
                <label for="score" class="block text-sm font-medium text-gray-700">Score</label>
                <div class="mt-1 flex rounded-md shadow-sm">
                  <input 
                    type="number" 
                    id="score"
                    name="score"
                    bind:value={score}
                    min="0"
                    max={maxScore}
                    step="0.1"
                    class="block w-full rounded-l-md border-gray-300 focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
                  />
                  <span class="inline-flex items-center rounded-r-md border border-l-0 border-gray-300 bg-gray-50 px-3 text-gray-500 sm:text-sm">
                    / {maxScore}
                  </span>
                </div>
                <div class="mt-1 text-sm text-gray-500">
                  {percentage}% ({getLetterGrade(score, maxScore)})
                </div>
              </div>

              <!-- Max Score -->
              <div>
                <label for="maxScore" class="block text-sm font-medium text-gray-700">Max Score</label>
                <input 
                  type="number" 
                  id="maxScore"
                  name="maxScore"
                  bind:value={maxScore}
                  min="1"
                  step="0.1"
                  class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
                />
              </div>

              <!-- Status -->
              <div>
                <label for="status" class="block text-sm font-medium text-gray-700">Status</label>
                <select 
                  id="status"
                  name="status"
                  bind:value={status}
                  class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
                >
                  <option value="SUBMITTED">Submitted</option>
                  <option value="GRADED">Graded</option>
                  <option value="RETURNED">Returned to Student</option>
                </select>
              </div>

              <!-- Feedback -->
              <div>
                <label for="feedback" class="block text-sm font-medium text-gray-700">Feedback</label>
                <textarea 
                  id="feedback"
                  name="feedback"
                  bind:value={feedback}
                  rows="6"
                  class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
                  placeholder="Provide detailed feedback to the student..."
                ></textarea>
              </div>

              <!-- Submit Button -->
              <button 
                type="submit"
                disabled={isSubmitting}
                class="w-full inline-flex justify-center items-center rounded-md bg-purple-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {#if isSubmitting}
                  <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                {:else}
                  <svg class="-ml-0.5 mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                  Save Grade
                {/if}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Assignment Context -->
      <div class="bg-white shadow sm:rounded-lg">
        <div class="px-4 py-5 sm:p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Assignment Statistics</h3>
          <dl class="space-y-3 text-sm">
            <div>
              <dt class="font-medium text-gray-500">Total Submissions</dt>
              <dd class="mt-1 text-gray-900">{data.assignmentStats.total}</dd>
            </div>
            <div>
              <dt class="font-medium text-gray-500">Submitted</dt>
              <dd class="mt-1 text-gray-900">{data.assignmentStats.submitted}</dd>
            </div>
            <div>
              <dt class="font-medium text-gray-500">Graded</dt>
              <dd class="mt-1 text-gray-900">{data.assignmentStats.graded}</dd>
            </div>
            {#if data.assignmentStats.avgScore > 0}
              <div>
                <dt class="font-medium text-gray-500">Class Average</dt>
                <dd class="mt-1 text-gray-900">{Math.round(data.assignmentStats.avgScore)}%</dd>
              </div>
            {/if}
          </dl>
          
          <div class="mt-4">
            <a 
              href="/instructor/assignments/{data.submission.assignment.id}"
              class="text-purple-600 hover:text-purple-500 text-sm font-medium"
            >
              View Assignment Details →
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>