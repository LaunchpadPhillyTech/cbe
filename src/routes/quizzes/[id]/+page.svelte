<script lang="ts">
  import type { PageData } from './$types';
  
  let { data }: { data: PageData } = $props();
  
  // Quiz state
  let quizStarted = $state(false);
  let currentQuestionIndex = $state(0);
  let answers = $state(new Map<string, string>());
  let timeRemaining = $state(data.quiz.timeLimit ? data.quiz.timeLimit * 60 : null); // Convert to seconds
  let isSubmitting = $state(false);
  let quizCompleted = $state(false);
  let startTime = $state<Date | null>(null);
  
  // Timer functionality
  let timerInterval: NodeJS.Timeout | null = null;
  
  function startQuiz() {
    quizStarted = true;
    startTime = new Date();
    
    if (timeRemaining) {
      timerInterval = setInterval(() => {
        if (timeRemaining && timeRemaining > 0) {
          timeRemaining--;
        } else {
          submitQuiz(); // Auto-submit when time runs out
        }
      }, 1000);
    }
  }
  
  function formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  
  function selectAnswer(questionId: string, answer: string) {
    answers.set(questionId, answer);
    answers = new Map(answers); // Trigger reactivity
  }
  
  function goToQuestion(index: number) {
    if (index >= 0 && index < data.questions.length) {
      currentQuestionIndex = index;
    }
  }
  
  function nextQuestion() {
    if (currentQuestionIndex < data.questions.length - 1) {
      currentQuestionIndex++;
    }
  }
  
  function previousQuestion() {
    if (currentQuestionIndex > 0) {
      currentQuestionIndex--;
    }
  }
  
  async function submitQuiz() {
    if (isSubmitting) return;
    
    isSubmitting = true;
    
    // Stop timer
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    
    try {
      const response = await fetch(`/api/quizzes/${data.quiz.id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          answers: Object.fromEntries(answers),
          timeSpent: startTime ? Math.floor((Date.now() - startTime.getTime()) / 1000) : null
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to submit quiz');
      }
      
      const result = await response.json();
      
      // Redirect to feedback page
      window.location.href = `/quizzes/${data.quiz.id}/results/${result.attemptId}`;
      
    } catch (error) {
      console.error('Error submitting quiz:', error);
      alert('Failed to submit quiz. Please try again.');
      isSubmitting = false;
    }
  }
  
  function getQuestionStatusColor(index: number): string {
    const question = data.questions[index];
    const hasAnswer = answers.has(question.id);
    
    if (index === currentQuestionIndex) {
      return 'bg-purple-600 text-white';
    } else if (hasAnswer) {
      return 'bg-green-100 text-green-800';
    } else {
      return 'bg-gray-100 text-gray-600';
    }
  }
  
  $effect(() => {
    // Cleanup timer when component unmounts
    return () => {
      if (timerInterval) {
        clearInterval(timerInterval);
      }
    };
  });
  
  let currentQuestion = $derived(data.questions[currentQuestionIndex]);
  let answeredCount = $derived(answers.size);
  let allQuestionsAnswered = $derived(answeredCount === data.questions.length);
  let progress = $derived((answeredCount / data.questions.length) * 100);
</script>

<div class="max-w-4xl mx-auto px-4 py-6">
  {#if !quizStarted}
    <!-- Quiz Start Screen -->
    <div class="bg-white shadow-lg rounded-lg overflow-hidden">
      <div class="px-6 py-8">
        <div class="text-center">
          <h1 class="text-3xl font-bold text-gray-900 mb-4">{data.quiz.title}</h1>
          <p class="text-lg text-gray-600 mb-8">{data.quiz.description}</p>
          
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div class="bg-blue-50 p-4 rounded-lg">
              <div class="text-2xl font-bold text-blue-600">{data.quiz.questionsCount}</div>
              <div class="text-sm text-blue-800">Questions</div>
            </div>
            <div class="bg-orange-50 p-4 rounded-lg">
              <div class="text-2xl font-bold text-orange-600">
                {data.quiz.timeLimit ? `${data.quiz.timeLimit} min` : 'No limit'}
              </div>
              <div class="text-sm text-orange-800">Time Limit</div>
            </div>
            <div class="bg-green-50 p-4 rounded-lg">
              <div class="text-2xl font-bold text-green-600">{data.quiz.passingScore}%</div>
              <div class="text-sm text-green-800">Passing Score</div>
            </div>
          </div>
          
          <div class="mb-6">
            <p class="text-sm text-gray-500 mb-2">
              Attempts: {data.userStatus.attemptsUsed} / {data.userStatus.maxAttempts}
            </p>
            {#if data.userStatus.latestAttempt}
              <div class="bg-gray-50 p-4 rounded-lg">
                <p class="text-sm text-gray-700">
                  <strong>Latest Attempt:</strong> 
                  {data.userStatus.latestAttempt.percentage}% 
                  ({data.userStatus.latestAttempt.isPassed ? 'Passed' : 'Failed'})
                </p>
                <p class="text-xs text-gray-500">
                  Completed: {new Date(data.userStatus.latestAttempt.completedAt).toLocaleString()}
                </p>
              </div>
            {/if}
          </div>
          
          {#if data.userStatus.canTakeQuiz}
            <button 
              onclick={startQuiz}
              class="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors"
            >
              Start Quiz
            </button>
          {:else}
            <div class="text-red-600 font-medium">
              You have used all available attempts for this quiz.
            </div>
          {/if}
        </div>
      </div>
    </div>
    
  {:else}
    <!-- Quiz Interface -->
    <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <!-- Question Navigation Sidebar -->
      <div class="lg:col-span-1">
        <div class="bg-white shadow rounded-lg p-4 sticky top-4">
          <h3 class="font-semibold text-gray-900 mb-4">Questions</h3>
          
          <!-- Timer -->
          {#if timeRemaining !== null}
            <div class="mb-4 p-3 bg-orange-50 rounded-lg">
              <div class="text-sm text-orange-800 font-medium">Time Remaining</div>
              <div class="text-2xl font-bold text-orange-600">{formatTime(timeRemaining)}</div>
            </div>
          {/if}
          
          <!-- Progress -->
          <div class="mb-4">
            <div class="flex justify-between text-sm text-gray-600 mb-1">
              <span>Progress</span>
              <span>{answeredCount}/{data.questions.length}</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div class="bg-purple-600 h-2 rounded-full transition-all duration-300" style="width: {progress}%"></div>
            </div>
          </div>
          
          <!-- Question Grid -->
          <div class="grid grid-cols-5 gap-2 mb-4">
            {#each data.questions as question, index}
              <button
                onclick={() => goToQuestion(index)}
                class="w-8 h-8 rounded text-xs font-medium transition-colors {getQuestionStatusColor(index)}"
              >
                {index + 1}
              </button>
            {/each}
          </div>
          
          <button
            onclick={submitQuiz}
            disabled={!allQuestionsAnswered || isSubmitting}
            class="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded transition-colors"
          >
            {#if isSubmitting}
              Submitting...
            {:else}
              Submit Quiz
            {/if}
          </button>
        </div>
      </div>
      
      <!-- Main Question Area -->
      <div class="lg:col-span-3">
        <div class="bg-white shadow rounded-lg p-6">
          <div class="mb-6">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-xl font-semibold text-gray-900">
                Question {currentQuestionIndex + 1} of {data.questions.length}
              </h2>
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                {currentQuestion.competencyCode}
              </span>
            </div>
            
            <div class="prose max-w-none mb-6">
              <p class="text-lg text-gray-800">{currentQuestion.prompt}</p>
            </div>
          </div>
          
          <!-- Answer Options -->
          <div class="mb-6">
            {#if currentQuestion.questionType === 'MULTIPLE_CHOICE'}
              <div class="space-y-3">
                {#each currentQuestion.options as option, index}
                  <label class="flex items-start space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="radio"
                      name="question-{currentQuestion.id}"
                      value={option}
                      checked={answers.get(currentQuestion.id) === option}
                      onchange={() => selectAnswer(currentQuestion.id, option)}
                      class="mt-1 text-purple-600 focus:ring-purple-500"
                    />
                    <span class="text-gray-900">{option}</span>
                  </label>
                {/each}
              </div>
              
            {:else if currentQuestion.questionType === 'TRUE_FALSE'}
              <div class="space-y-3">
                {#each ['True', 'False'] as option}
                  <label class="flex items-start space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="radio"
                      name="question-{currentQuestion.id}"
                      value={option}
                      checked={answers.get(currentQuestion.id) === option}
                      onchange={() => selectAnswer(currentQuestion.id, option)}
                      class="mt-1 text-purple-600 focus:ring-purple-500"
                    />
                    <span class="text-gray-900">{option}</span>
                  </label>
                {/each}
              </div>
              
            {:else}
              <!-- Short Answer / Essay -->
              <textarea
                value={answers.get(currentQuestion.id) || ''}
                oninput={(e) => selectAnswer(currentQuestion.id, e.target.value)}
                placeholder="Type your answer here..."
                rows={currentQuestion.questionType === 'ESSAY' ? 8 : 4}
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              ></textarea>
            {/if}
          </div>
          
          <!-- Navigation -->
          <div class="flex justify-between">
            <button
              onclick={previousQuestion}
              disabled={currentQuestionIndex === 0}
              class="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
              </svg>
              Previous
            </button>
            
            <button
              onclick={nextQuestion}
              disabled={currentQuestionIndex === data.questions.length - 1}
              class="flex items-center px-4 py-2 text-sm font-medium text-white bg-purple-600 border border-transparent rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
              <svg class="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  {/if}
</div>