<script lang="ts">
  import type { PageData } from './$types';
  
  let { data }: { data: PageData } = $props();
  
  let showDetailedResults = $state(false);
  let showStudyPlan = $state(false);
  
  function getScoreColor(percentage: number): string {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 80) return 'text-blue-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-red-600';
  }
  
  function getScoreBgColor(percentage: number): string {
    if (percentage >= 90) return 'bg-green-100';
    if (percentage >= 80) return 'bg-blue-100';
    if (percentage >= 70) return 'bg-yellow-100';
    return 'bg-red-100';
  }
  
  function getCompetencyColor(score: number): string {
    if (score >= 80) return 'bg-green-100 text-green-800';
    if (score >= 70) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  }
  
  function formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  }
  
  function getQuestionIcon(isCorrect: boolean | null): string {
    if (isCorrect === true) return '✓';
    if (isCorrect === false) return '✗';
    return '⋯'; // Pending manual review
  }
  
  function getQuestionIconColor(isCorrect: boolean | null): string {
    if (isCorrect === true) return 'text-green-600';
    if (isCorrect === false) return 'text-red-600';
    return 'text-yellow-600';
  }
</script>

<div class="max-w-4xl mx-auto px-4 py-6">
  <!-- Header -->
  <div class="mb-8">
    <h1 class="text-3xl font-bold text-gray-900 mb-2">{data.attempt.quizTitle} - Results</h1>
    <p class="text-gray-600">{data.attempt.courseName}</p>
    {#if data.isInstructor}
      <p class="text-sm text-gray-500 mt-1">Student: {data.attempt.studentName}</p>
    {/if}
  </div>

  <!-- Overall Score Card -->
  <div class="bg-white shadow-lg rounded-lg overflow-hidden mb-8">
    <div class="px-6 py-8">
      <div class="text-center">
        <div class="inline-flex items-center justify-center w-24 h-24 rounded-full {getScoreBgColor(data.attempt.percentage || 0)} mb-4">
          <span class="text-3xl font-bold {getScoreColor(data.attempt.percentage || 0)}">
            {data.attempt.percentage || 0}%
          </span>
        </div>
        
        <h2 class="text-2xl font-bold text-gray-900 mb-2">
          {#if data.attempt.isPassed}
            🎉 Congratulations! You Passed!
          {:else}
            📚 Keep Learning - You Can Do It!
          {/if}
        </h2>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div class="bg-gray-50 p-4 rounded-lg">
            <div class="text-2xl font-bold text-gray-900">{data.attempt.score}/{data.attempt.maxScore}</div>
            <div class="text-sm text-gray-600">Points Earned</div>
          </div>
          <div class="bg-gray-50 p-4 rounded-lg">
            <div class="text-2xl font-bold text-gray-900">{data.attempt.passingScore}%</div>
            <div class="text-sm text-gray-600">Passing Score</div>
          </div>
          <div class="bg-gray-50 p-4 rounded-lg">
            <div class="text-2xl font-bold text-gray-900">{formatTime(data.attempt.timeSpent || 0)}</div>
            <div class="text-sm text-gray-600">Time Spent</div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Competency Breakdown -->
  {#if data.attempt.competencyBreakdown}
    <div class="bg-white shadow rounded-lg p-6 mb-8">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">Competency Performance</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        {#each Object.entries(data.attempt.competencyBreakdown) as [competency, score]}
          <div class="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
            <span class="text-sm font-medium text-gray-900">{competency}</span>
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium {getCompetencyColor(score)}">
              {score}%
            </span>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <!-- AI Feedback -->
  {#if data.attempt.aiFeedback}
    <div class="bg-white shadow rounded-lg p-6 mb-8">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">
        🤖 AI-Generated Feedback
      </h3>
      <div class="prose max-w-none text-gray-700">
        <div class="whitespace-pre-wrap">{data.attempt.aiFeedback}</div>
      </div>
    </div>
  {/if}

  <!-- Study Plan -->
  {#if data.attempt.studyPlan}
    <div class="bg-white shadow rounded-lg p-6 mb-8">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold text-gray-900">
          📋 Personalized Study Plan
        </h3>
        <button
          onclick={() => showStudyPlan = !showStudyPlan}
          class="text-purple-600 hover:text-purple-800 text-sm font-medium"
        >
          {showStudyPlan ? 'Hide' : 'Show'} Study Plan
        </button>
      </div>
      
      {#if showStudyPlan}
        <div class="prose max-w-none text-gray-700">
          <div class="whitespace-pre-wrap">{data.attempt.studyPlan}</div>
        </div>
      {/if}
    </div>
  {/if}

  <!-- Learning Resources -->
  {#if data.learningResources.length > 0}
    <div class="bg-white shadow rounded-lg p-6 mb-8">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">
        🎯 Recommended Learning Resources
      </h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        {#each data.learningResources as resource}
          <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            class="block p-4 border border-gray-200 rounded-lg hover:border-purple-300 hover:shadow-md transition-all"
          >
            <div class="flex items-start justify-between mb-2">
              <h4 class="font-medium text-gray-900 text-sm">{resource.title}</h4>
              <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                {resource.resourceType.toLowerCase()}
              </span>
            </div>
            <p class="text-gray-600 text-sm mb-2">{resource.description}</p>
            <div class="flex items-center justify-between text-xs text-gray-500">
              <span>Difficulty: {resource.difficulty}</span>
              {#if resource.estimatedMinutes}
                <span>~{resource.estimatedMinutes} min</span>
              {/if}
            </div>
            <div class="mt-2">
              <div class="flex flex-wrap gap-1">
                {#each resource.competencyCodes as code}
                  <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                    {code}
                  </span>
                {/each}
              </div>
            </div>
          </a>
        {/each}
      </div>
    </div>
  {/if}

  <!-- Detailed Results -->
  <div class="bg-white shadow rounded-lg p-6 mb-8">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-lg font-semibold text-gray-900">Question-by-Question Results</h3>
      <button
        onclick={() => showDetailedResults = !showDetailedResults}
        class="text-purple-600 hover:text-purple-800 text-sm font-medium"
      >
        {showDetailedResults ? 'Hide' : 'Show'} Details
      </button>
    </div>
    
    {#if showDetailedResults}
      <div class="space-y-6">
        {#each data.responses as response, index}
          <div class="border border-gray-200 rounded-lg p-4">
            <div class="flex items-start justify-between mb-3">
              <div class="flex items-center space-x-3">
                <span class="flex items-center justify-center w-6 h-6 rounded-full text-sm font-medium {getQuestionIconColor(response.isCorrect)} bg-current bg-opacity-10">
                  {getQuestionIcon(response.isCorrect)}
                </span>
                <span class="font-medium text-gray-900">Question {index + 1}</span>
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                  {response.question.competencyCode}
                </span>
              </div>
              <div class="text-sm text-gray-600">
                {response.pointsEarned}/{response.question.points} points
              </div>
            </div>
            
            <div class="mb-3">
              <p class="text-gray-800 mb-2">{response.question.prompt}</p>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h5 class="text-sm font-medium text-gray-700 mb-1">Your Answer:</h5>
                <p class="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                  {response.answer || 'No answer provided'}
                </p>
              </div>
              
              {#if response.question.correctAnswer && (response.question.questionType === 'MULTIPLE_CHOICE' || response.question.questionType === 'TRUE_FALSE')}
                <div>
                  <h5 class="text-sm font-medium text-gray-700 mb-1">Correct Answer:</h5>
                  <p class="text-sm text-green-900 bg-green-50 p-2 rounded">
                    {response.question.correctAnswer}
                  </p>
                </div>
              {/if}
            </div>
          </div>
        {/each}
      </div>
    {/if}
  </div>

  <!-- Actions -->
  <div class="flex justify-center space-x-4">
    <a
      href="/student"
      class="inline-flex items-center px-6 py-3 border border-gray-300 shadow-sm text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
    >
      Back to Dashboard
    </a>
    
    {#if !data.attempt.isPassed && data.learningResources.length > 0}
      <button
        onclick={() => {
          // Track resource usage for analytics
          data.learningResources.forEach(resource => {
            fetch(`/api/learning-resources/${resource.id}/track-usage`, { method: 'POST' })
              .catch(console.warn);
          });
        }}
        class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
      >
        Start Learning Plan
      </button>
    {/if}
  </div>
</div>