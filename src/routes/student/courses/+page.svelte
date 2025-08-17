<script lang="ts">
  import type { PageData } from './$types';
  
  let { data }: { data: PageData } = $props();

  function formatDate(date: string | Date) {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function getProgressColor(percentage: number) {
    if (percentage >= 90) return 'bg-green-500';
    if (percentage >= 70) return 'bg-blue-500';
    if (percentage >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  }

  function getScoreColor(score: number) {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-blue-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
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
</script>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <div class="bg-white shadow-sm border-b">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="py-6">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">My Courses</h1>
            <p class="text-sm text-gray-600 mt-1">
              Track your progress and access course materials
            </p>
          </div>
          <div class="flex items-center space-x-4">
            <div class="text-sm text-gray-600">
              {data.courses.length} course{data.courses.length !== 1 ? 's' : ''} enrolled
            </div>
          </div>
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
        <h3 class="text-lg font-medium text-gray-900 mb-2">No courses enrolled</h3>
        <p class="text-gray-600 mb-6">Contact your instructor to get enrolled in courses.</p>
      </div>
    {:else}
      <!-- Course Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {#each data.courses as { enrollment, course, progress }}
          <div class="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
            <!-- Course Header -->
            <div class="p-6">
              <div class="flex items-start justify-between mb-4">
                <div>
                  <h3 class="text-lg font-semibold text-gray-900">{course.title}</h3>
                  <p class="text-sm text-gray-600 font-medium">{course.code}</p>
                </div>
                <div class="flex items-center space-x-1">
                  <div class="w-3 h-3 {getProgressColor(progress.completionRate)} rounded-full"></div>
                  <span class="text-xs font-medium text-gray-600">{Math.round(progress.completionRate)}%</span>
                </div>
              </div>

              {#if course.description}
                <p class="text-sm text-gray-700 mb-4 line-clamp-2">{course.description}</p>
              {/if}

              <!-- Instructor Info -->
              <div class="flex items-center space-x-2 mb-4">
                <div class="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center">
                  <svg class="w-3 h-3 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" />
                  </svg>
                </div>
                <div>
                  <p class="text-xs font-medium text-gray-900">{course.instructor.name || 'Instructor'}</p>
                  <p class="text-xs text-gray-500">{course.instructor.email}</p>
                </div>
              </div>

              <!-- Progress Stats -->
              <div class="grid grid-cols-2 gap-4 mb-4">
                <div class="text-center">
                  <p class="text-lg font-semibold text-gray-900">{progress.completedAssignments}/{progress.totalAssignments}</p>
                  <p class="text-xs text-gray-600">Assignments</p>
                </div>
                <div class="text-center">
                  <p class="text-lg font-semibold {getScoreColor(progress.averageScore)}">
                    {progress.averageScore > 0 ? Math.round(progress.averageScore) + '%' : 'N/A'}
                  </p>
                  <p class="text-xs text-gray-600">Avg Score</p>
                </div>
              </div>

              <!-- Progress Bar -->
              <div class="mb-4">
                <div class="flex justify-between text-xs text-gray-600 mb-1">
                  <span>Progress</span>
                  <span>{Math.round(progress.completionRate)}%</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div class="{getProgressColor(progress.completionRate)} h-2 rounded-full" style="width: {progress.completionRate}%"></div>
                </div>
              </div>

              <!-- Quick Stats -->
              <div class="flex justify-between text-xs text-gray-600 mb-4">
                <span>{progress.totalContent} content items</span>
                <span>{progress.upcomingAssignments} upcoming</span>
              </div>
            </div>

            <!-- Course Actions -->
            <div class="border-t bg-gray-50 px-6 py-3">
              <div class="flex space-x-2">
                <a
                  href="/student/courses/{course.id}"
                  class="flex-1 bg-blue-600 text-white text-center px-3 py-2 rounded-md text-sm font-medium hover:bg-blue-700"
                >
                  Enter Course
                </a>
                <a
                  href="/student/assignments?course={course.id}"
                  class="flex-1 bg-gray-200 text-gray-700 text-center px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-300"
                >
                  Assignments
                </a>
              </div>
            </div>
          </div>
        {/each}
      </div>

      <!-- Course Statistics Summary -->
      <div class="mt-8 bg-white rounded-lg shadow-sm border p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Learning Summary</h3>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div class="text-center">
            <p class="text-2xl font-bold text-blue-600">{data.courses.length}</p>
            <p class="text-sm text-gray-600">Courses Enrolled</p>
          </div>
          <div class="text-center">
            <p class="text-2xl font-bold text-green-600">
              {data.courses.reduce((sum, c) => sum + c.progress.completedAssignments, 0)}
            </p>
            <p class="text-sm text-gray-600">Assignments Completed</p>
          </div>
          <div class="text-center">
            <p class="text-2xl font-bold text-purple-600">
              {Math.round(data.courses.reduce((sum, c) => sum + c.progress.completionRate, 0) / data.courses.length)}%
            </p>
            <p class="text-sm text-gray-600">Overall Progress</p>
          </div>
          <div class="text-center">
            <p class="text-2xl font-bold text-orange-600">
              {data.courses.reduce((sum, c) => sum + c.progress.upcomingAssignments, 0)}
            </p>
            <p class="text-sm text-gray-600">Upcoming Assignments</p>
          </div>
        </div>
      </div>
    {/if}
  </div>
</div>