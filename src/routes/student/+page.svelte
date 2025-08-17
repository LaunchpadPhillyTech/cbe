<script lang="ts">
  import type { PageData } from './$types';
  
  let { data }: { data: PageData } = $props();

  function formatDate(date: string | Date) {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatDueDate(date: string | Date) {
    const dueDate = new Date(date);
    const now = new Date();
    const diffDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Due today';
    if (diffDays === 1) return 'Due tomorrow';
    return `Due in ${diffDays} days`;
  }
</script>

<div class="px-4 py-6 sm:px-0">
  <div class="border-4 border-dashed border-gray-200 rounded-lg p-8">
    <h1 class="text-2xl font-bold text-gray-900 mb-6">Student Dashboard</h1>
    
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <!-- My Courses -->
      <div class="bg-white overflow-hidden shadow rounded-lg">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">My Courses</dt>
                <dd class="text-lg font-medium text-gray-900">{data.stats.totalCourses} enrolled</dd>
              </dl>
            </div>
          </div>
          <div class="mt-4">
            <a href="/student/courses" class="text-blue-600 hover:text-blue-500">
              Browse courses →
            </a>
          </div>
        </div>
      </div>
      
      <!-- Assignments -->
      <div class="bg-white overflow-hidden shadow rounded-lg">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg class="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Assignments</dt>
                <dd class="text-lg font-medium text-gray-900">{data.stats.pendingAssignments} pending</dd>
              </dl>
            </div>
          </div>
          <div class="mt-4">
            <a href="/student/assignments" class="text-green-600 hover:text-green-500">
              View assignments →
            </a>
          </div>
        </div>
      </div>
      
      <!-- Progress Tracking -->
      <div class="bg-white overflow-hidden shadow rounded-lg">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg class="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Progress</dt>
                <dd class="text-lg font-medium text-gray-900">Track competencies</dd>
              </dl>
            </div>
          </div>
          <div class="mt-4">
            <a href="/student/progress" class="text-purple-600 hover:text-purple-500">
              View progress →
            </a>
          </div>
        </div>
      </div>
      
      <!-- Learning Resources -->
      <div class="bg-white overflow-hidden shadow rounded-lg">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg class="h-6 w-6 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Learning</dt>
                <dd class="text-lg font-medium text-gray-900">Study resources</dd>
              </dl>
            </div>
          </div>
          <div class="mt-4">
            <a href="/learning-resources" class="text-orange-600 hover:text-orange-500">
              Browse resources →
            </a>
          </div>
        </div>
      </div>
      
      <!-- Notifications -->
      <div class="bg-white overflow-hidden shadow rounded-lg">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg class="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-5 5v-5zM4 19h6v-6H4v6zM14 9V4h6v5h-6z" />
              </svg>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Notifications</dt>
                <dd class="text-lg font-medium text-gray-900">{data.stats.unreadNotifications} unread</dd>
              </dl>
            </div>
          </div>
          <div class="mt-4">
            <a href="/student/notifications" class="text-yellow-600 hover:text-yellow-500">
              View all →
            </a>
          </div>
        </div>
      </div>
      
      <!-- Profile Settings -->
      <div class="bg-white overflow-hidden shadow rounded-lg">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg class="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Profile</dt>
                <dd class="text-lg font-medium text-gray-900">Account settings</dd>
              </dl>
            </div>
          </div>
          <div class="mt-4">
            <a href="/student/profile" class="text-gray-600 hover:text-gray-500">
              Edit profile →
            </a>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Recent Activity Section -->
    {#if data.stats.totalCourses > 0}
      <div class="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Upcoming Assignments -->
        <div class="bg-white rounded-lg shadow">
          <div class="p-6">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-medium text-gray-900">Upcoming Assignments</h3>
              <a href="/student/assignments" class="text-sm text-blue-600 hover:text-blue-500">View all</a>
            </div>
            
            {#if data.recentActivity.upcomingAssignments.length === 0}
              <p class="text-sm text-gray-500">No upcoming assignments</p>
            {:else}
              <div class="space-y-3">
                {#each data.recentActivity.upcomingAssignments as assignment}
                  <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div class="flex-1">
                      <p class="text-sm font-medium text-gray-900">{assignment.title}</p>
                      <p class="text-xs text-gray-500">{assignment.course.code} - {assignment.course.title}</p>
                    </div>
                    <div class="text-right">
                      {#if assignment.dueDate}
                        <p class="text-xs text-orange-600 font-medium">{formatDueDate(assignment.dueDate)}</p>
                      {/if}
                    </div>
                  </div>
                {/each}
              </div>
            {/if}
          </div>
        </div>

        <!-- Recent Notifications -->
        <div class="bg-white rounded-lg shadow">
          <div class="p-6">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-medium text-gray-900">Recent Notifications</h3>
              <a href="/student/notifications" class="text-sm text-blue-600 hover:text-blue-500">View all</a>
            </div>
            
            {#if data.recentActivity.recentNotifications.length === 0}
              <p class="text-sm text-gray-500">No recent notifications</p>
            {:else}
              <div class="space-y-3">
                {#each data.recentActivity.recentNotifications as notification}
                  <div class="flex items-start space-x-3 p-3 {notification.isRead ? 'bg-gray-50' : 'bg-blue-50'} rounded-lg">
                    <div class="flex-shrink-0">
                      {#if !notification.isRead}
                        <div class="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      {:else}
                        <div class="w-2 h-2 bg-gray-300 rounded-full mt-2"></div>
                      {/if}
                    </div>
                    <div class="flex-1">
                      <p class="text-sm font-medium text-gray-900">{notification.title}</p>
                      <p class="text-xs text-gray-600 mt-1">{notification.message}</p>
                      <p class="text-xs text-gray-500 mt-1">{formatDate(notification.sentAt)}</p>
                    </div>
                  </div>
                {/each}
              </div>
            {/if}
          </div>
        </div>
      </div>
    {:else}
      <!-- Welcome Message for New Students -->
      <div class="mt-8 bg-green-50 border border-green-200 rounded-lg p-4">
        <div class="flex">
          <div class="flex-shrink-0">
            <svg class="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
            </svg>
          </div>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-green-800">
              Welcome to Your Learning Journey!
            </h3>
            <div class="mt-2 text-sm text-green-700">
              <p>
                Get started by enrolling in courses and exploring the competency framework. 
                Track your progress as you complete assignments and develop your skills.
              </p>
            </div>
          </div>
        </div>
      </div>
    {/if}
  </div>
</div>