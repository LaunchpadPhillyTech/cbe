<script lang="ts">
  import type { PageData } from './$types';
  import { AdminStats } from '$lib/components/admin/index.js';
  
  let { data }: { data: PageData } = $props();

  // Overview Statistics
  let overviewStats = $derived([
    {
      label: 'Total Users',
      value: data.analytics.users.total,
      icon: '👥',
      color: 'blue' as const,
      change: data.analytics.users.growth !== 0 && !isNaN(data.analytics.users.growth) ? {
        value: Math.abs(data.analytics.users.growth),
        type: data.analytics.users.growth > 0 ? 'increase' as const : 'decrease' as const,
        period: 'vs last month'
      } : undefined,
      href: '/admin/users'
    },
    {
      label: 'Active Courses',
      value: data.analytics.courses.active,
      icon: '📚',
      color: 'green' as const,
      change: data.analytics.courses.enrollmentGrowth !== 0 && !isNaN(data.analytics.courses.enrollmentGrowth) ? {
        value: Math.abs(data.analytics.courses.enrollmentGrowth),
        type: data.analytics.courses.enrollmentGrowth > 0 ? 'increase' as const : 'decrease' as const,
        period: 'enrollment growth'
      } : undefined
    },
    {
      label: 'Assignment Completion',
      value: `${isNaN(data.analytics.assignments.completionRate) ? 0 : data.analytics.assignments.completionRate}%`,
      icon: '✅',
      color: 'yellow' as const,
      change: data.analytics.assignments.submissionGrowth !== 0 && !isNaN(data.analytics.assignments.submissionGrowth) ? {
        value: Math.abs(data.analytics.assignments.submissionGrowth),
        type: data.analytics.assignments.submissionGrowth > 0 ? 'increase' as const : 'decrease' as const,
        period: 'submission activity'
      } : undefined
    },
    {
      label: 'Quiz Pass Rate',
      value: `${isNaN(data.analytics.quizzes.passRate) ? 0 : data.analytics.quizzes.passRate}%`,
      icon: '🎯',
      color: 'purple' as const
    }
  ]);

  // User Analytics
  let userStats = $derived([
    {
      label: 'Total Users',
      value: data.analytics.users.total,
      icon: '👥',
      color: 'blue' as const
    },
    {
      label: 'Active This Week',
      value: data.analytics.users.active,
      icon: '🟢',
      color: 'green' as const
    },
    {
      label: 'New This Month',
      value: data.analytics.users.newThisMonth,
      icon: '🆕',
      color: 'purple' as const
    },
    {
      label: 'Students',
      value: data.analytics.users.byRole.STUDENT || 0,
      icon: '🎓',
      color: 'green' as const
    },
    {
      label: 'Instructors',
      value: data.analytics.users.byRole.INSTRUCTOR || 0,
      icon: '👨‍🏫',
      color: 'blue' as const
    },
    {
      label: 'Administrators',
      value: data.analytics.users.byRole.ADMIN || 0,
      icon: '🛡️',
      color: 'red' as const
    }
  ]);

  // Course Analytics
  let courseStats = $derived([
    {
      label: 'Total Courses',
      value: data.analytics.courses.total,
      icon: '📚',
      color: 'blue' as const
    },
    {
      label: 'Active Courses',
      value: data.analytics.courses.active,
      icon: '✅',
      color: 'green' as const
    },
    {
      label: 'Total Enrollments',
      value: data.analytics.courses.enrollments,
      icon: '📝',
      color: 'purple' as const
    },
    {
      label: 'New Enrollments',
      value: data.analytics.courses.newEnrollments,
      icon: '🆕',
      color: 'yellow' as const
    }
  ]);

  // Assignment & Quiz Analytics
  let assessmentStats = $derived([
    {
      label: 'Total Assignments',
      value: data.analytics.assignments.total,
      icon: '📋',
      color: 'blue' as const
    },
    {
      label: 'Published',
      value: data.analytics.assignments.published,
      icon: '📤',
      color: 'green' as const
    },
    {
      label: 'Submissions',
      value: data.analytics.assignments.submissions,
      icon: '📨',
      color: 'purple' as const
    },
    {
      label: 'Graded',
      value: data.analytics.assignments.graded,
      icon: '✅',
      color: 'yellow' as const
    },
    {
      label: 'Active Quizzes',
      value: data.analytics.quizzes.active,
      icon: '🧪',
      color: 'red' as const
    },
    {
      label: 'Quiz Attempts',
      value: data.analytics.quizzes.attempts,
      icon: '🎯',
      color: 'gray' as const
    }
  ]);

  // Learning Resources
  let resourceStats = $derived([
    {
      label: 'Total Resources',
      value: data.analytics.learningResources.total,
      icon: '📖',
      color: 'blue' as const
    },
    {
      label: 'Active Resources',
      value: data.analytics.learningResources.active,
      icon: '✅',
      color: 'green' as const
    },
    {
      label: 'Average Rating',
      value: data.analytics.learningResources.averageRating,
      icon: '⭐',
      color: 'yellow' as const
    },
    {
      label: 'Competency Usage',
      value: `${isNaN(data.analytics.competencies.usageRate) ? 0 : data.analytics.competencies.usageRate}%`,
      icon: '🎯',
      color: 'purple' as const
    }
  ]);

  function getResourceTypeIcon(type: string): string {
    const icons: Record<string, string> = {
      'ARTICLE': '📄',
      'VIDEO': '🎥',
      'TUTORIAL': '📖',
      'COURSE': '🎓',
      'DOCUMENTATION': '📚',
      'PRACTICE': '💻',
      'BOOK': '📕'
    };
    return icons[type] || '📄';
  }

  function formatNumber(num: number): string {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  }
</script>

<div class="px-4 py-6 sm:px-0">
  <!-- Header -->
  <div class="mb-8">
    <div class="md:flex md:items-center md:justify-between">
      <div class="min-w-0 flex-1">
        <h1 class="text-3xl font-bold leading-7 text-gray-900 sm:truncate sm:text-4xl sm:tracking-tight">
          Platform Insights
        </h1>
        <p class="mt-1 text-sm text-gray-500">
          Comprehensive analytics and insights for your CBE platform
        </p>
      </div>
      <div class="mt-4 flex md:mt-0 md:ml-4">
        <span class="text-sm text-gray-500">
          Last updated: {new Date().toLocaleDateString()}
        </span>
      </div>
    </div>
  </div>

  <!-- Overview Dashboard -->
  <div class="mb-8">
    <h2 class="text-xl font-semibold text-gray-900 mb-4">Platform Overview</h2>
    <AdminStats stats={overviewStats} columns={4} />
  </div>

  <!-- User Analytics -->
  <div class="mb-8">
    <div class="bg-white shadow rounded-lg">
      <div class="px-4 py-5 sm:p-6">
        <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">User Analytics</h3>
        <AdminStats stats={userStats} columns={3} />
        
        {#if data.analytics.users.growth !== 0}
          <div class="mt-4 p-3 bg-blue-50 rounded-lg">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <svg class="h-5 w-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <div class="ml-3">
                <p class="text-sm font-medium text-blue-800">
                  {data.analytics.users.growth > 0 ? 'Growing' : 'Declining'} user base: 
                  {isNaN(data.analytics.users.growth) ? 0 : Math.abs(data.analytics.users.growth)}% {data.analytics.users.growth > 0 ? 'increase' : 'decrease'} 
                  compared to last month
                </p>
              </div>
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>

  <!-- Course Analytics -->
  <div class="mb-8">
    <div class="bg-white shadow rounded-lg">
      <div class="px-4 py-5 sm:p-6">
        <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">Course & Enrollment Analytics</h3>
        <AdminStats stats={courseStats} columns={4} />
        
        {#if data.analytics.courses.topCourses.length > 0}
          <div class="mt-6">
            <h4 class="text-sm font-medium text-gray-900 mb-3">Most Popular Courses</h4>
            <div class="space-y-2">
              {#each data.analytics.courses.topCourses as course}
                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p class="text-sm font-medium text-gray-900">{course.title}</p>
                    <p class="text-xs text-gray-500">Instructor: {course.instructor}</p>
                  </div>
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {course.enrollments} students
                  </span>
                </div>
              {/each}
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>

  <!-- Assignment & Quiz Analytics -->
  <div class="mb-8">
    <div class="bg-white shadow rounded-lg">
      <div class="px-4 py-5 sm:p-6">
        <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">Assessment Analytics</h3>
        <AdminStats stats={assessmentStats} columns={3} />
        
        <div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Assignment Insights -->
          <div class="p-4 bg-green-50 rounded-lg">
            <h4 class="text-sm font-medium text-green-900 mb-2">Assignment Performance</h4>
            <div class="space-y-2 text-sm text-green-800">
              <p>Completion Rate: <strong>{isNaN(data.analytics.assignments.completionRate) ? 0 : data.analytics.assignments.completionRate}%</strong></p>
              <p>Recent Activity: <strong>{data.analytics.assignments.recentSubmissions}</strong> submissions this week</p>
              {#if data.analytics.assignments.submissionGrowth !== 0 && !isNaN(data.analytics.assignments.submissionGrowth)}
                <p class="text-xs">
                  {data.analytics.assignments.submissionGrowth > 0 ? '↗️' : '↘️'} 
                  {Math.abs(data.analytics.assignments.submissionGrowth)}% vs last month
                </p>
              {/if}
            </div>
          </div>

          <!-- Quiz Insights -->
          <div class="p-4 bg-purple-50 rounded-lg">
            <h4 class="text-sm font-medium text-purple-900 mb-2">Quiz Performance</h4>
            <div class="space-y-2 text-sm text-purple-800">
              <p>Pass Rate: <strong>{isNaN(data.analytics.quizzes.passRate) ? 0 : data.analytics.quizzes.passRate}%</strong></p>
              <p>Average Score: <strong>{isNaN(data.analytics.quizzes.averageScore) ? 0 : data.analytics.quizzes.averageScore}%</strong></p>
              <p>Total Attempts: <strong>{formatNumber(data.analytics.quizzes.attempts)}</strong></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Competency Analytics -->
  <div class="mb-8">
    <div class="bg-white shadow rounded-lg">
      <div class="px-4 py-5 sm:p-6">
        <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">Competency Framework Usage</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div class="text-center p-4 bg-blue-50 rounded-lg">
            <div class="text-2xl font-bold text-blue-900">{data.analytics.competencies.total}</div>
            <div class="text-sm text-blue-600">Total Competencies</div>
          </div>
          <div class="text-center p-4 bg-green-50 rounded-lg">
            <div class="text-2xl font-bold text-green-900">{data.analytics.competencies.inUse}</div>
            <div class="text-sm text-green-600">In Active Use</div>
          </div>
          <div class="text-center p-4 bg-purple-50 rounded-lg">
            <div class="text-2xl font-bold text-purple-900">{isNaN(data.analytics.competencies.usageRate) ? 0 : data.analytics.competencies.usageRate}%</div>
            <div class="text-sm text-purple-600">Usage Rate</div>
          </div>
        </div>

        {#if data.analytics.competencies.topCompetencies.length > 0}
          <div>
            <h4 class="text-sm font-medium text-gray-900 mb-3">Most Used Competencies</h4>
            <div class="space-y-2">
              {#each data.analytics.competencies.topCompetencies as competency}
                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p class="text-sm font-medium text-gray-900">{competency.code}: {competency.title}</p>
                    <p class="text-xs text-gray-500">Domain: {competency.domain}</p>
                  </div>
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                    {competency.assignmentCount} assignments
                  </span>
                </div>
              {/each}
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>

  <!-- Learning Resources Analytics -->
  <div class="mb-8">
    <div class="bg-white shadow rounded-lg">
      <div class="px-4 py-5 sm:p-6">
        <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">Learning Resources</h3>
        <AdminStats stats={resourceStats} columns={4} />
        
        {#if data.analytics.learningResources.topResources.length > 0}
          <div class="mt-6">
            <h4 class="text-sm font-medium text-gray-900 mb-3">Top Learning Resources</h4>
            <div class="space-y-2">
              {#each data.analytics.learningResources.topResources as resource}
                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div class="flex items-center space-x-3">
                    <span class="text-lg">{getResourceTypeIcon(resource.resourceType)}</span>
                    <div>
                      <p class="text-sm font-medium text-gray-900">{resource.title}</p>
                      {#if resource.provider}
                        <p class="text-xs text-gray-500">by {resource.provider}</p>
                      {/if}
                    </div>
                  </div>
                  <div class="flex items-center space-x-2">
                    <span class="text-xs text-yellow-600">
                      ⭐ {resource.rating.toFixed(1)}
                    </span>
                    <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                      {resource.usageCount} uses
                    </span>
                  </div>
                </div>
              {/each}
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>

  <!-- System Health -->
  <div class="mb-8">
    <div class="bg-white shadow rounded-lg">
      <div class="px-4 py-5 sm:p-6">
        <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">System Health</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="text-center p-4 bg-green-50 rounded-lg">
            <div class="text-2xl font-bold text-green-900">{data.analytics.system.uptimePercentage}%</div>
            <div class="text-sm text-green-600">Uptime</div>
          </div>
          <div class="text-center p-4 bg-blue-50 rounded-lg">
            <div class="text-2xl font-bold text-blue-900">{formatNumber(data.analytics.system.auditLogs)}</div>
            <div class="text-sm text-blue-600">Total Audit Logs</div>
          </div>
          <div class="text-center p-4 bg-yellow-50 rounded-lg">
            <div class="text-2xl font-bold text-yellow-900">{data.analytics.system.recentAuditLogs}</div>
            <div class="text-sm text-yellow-600">Recent Activity (24h)</div>
          </div>
        </div>

        <div class="mt-4 p-3 bg-green-50 rounded-lg">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg class="h-5 w-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div class="ml-3">
              <p class="text-sm font-medium text-green-800">
                System is running smoothly. All core services are operational.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Quick Actions -->
  <div class="bg-white shadow rounded-lg">
    <div class="px-4 py-5 sm:p-6">
      <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">Quick Actions</h3>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <a
          href="/admin/users"
          class="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div class="flex items-center space-x-3">
            <span class="text-2xl">👥</span>
            <div>
              <h4 class="text-sm font-medium text-gray-900">Manage Users</h4>
              <p class="text-xs text-gray-500">View and manage user accounts</p>
            </div>
          </div>
        </a>
        
        <a
          href="/admin/settings"
          class="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div class="flex items-center space-x-3">
            <span class="text-2xl">⚙️</span>
            <div>
              <h4 class="text-sm font-medium text-gray-900">System Settings</h4>
              <p class="text-xs text-gray-500">Configure platform settings</p>
            </div>
          </div>
        </a>
        
        <a
          href="/admin/competencies"
          class="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div class="flex items-center space-x-3">
            <span class="text-2xl">🎯</span>
            <div>
              <h4 class="text-sm font-medium text-gray-900">Competency Framework</h4>
              <p class="text-xs text-gray-500">Manage competencies and skills</p>
            </div>
          </div>
        </a>
      </div>
    </div>
  </div>
</div>