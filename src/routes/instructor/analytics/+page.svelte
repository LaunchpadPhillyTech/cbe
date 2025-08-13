<script lang="ts">
  import type { PageData } from './$types';
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';
  
  let { data }: { data: PageData } = $props();
  
  // Filter states
  let selectedTimeFilter = $state(data.filters.timeFilter);
  let selectedCourseFilter = $state(data.filters.courseFilter);
  
  function getPassRateColor(passRate: number): string {
    if (passRate >= 80) return 'text-green-600';
    if (passRate >= 60) return 'text-yellow-600';
    return 'text-red-600';
  }
  
  function getPassRateBg(passRate: number): string {
    if (passRate >= 80) return 'bg-green-100';
    if (passRate >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  }
  
  function getCompetencyAlert(passRate: number): string {
    if (passRate < 50) return '🚨 Critical';
    if (passRate < 70) return '⚠️ Needs attention';
    return '✅ Good';
  }
  
  function getStatusColor(status: string): string {
    switch (status) {
      case 'at-risk': return 'text-red-600';
      case 'needs-attention': return 'text-yellow-600';
      case 'good': return 'text-green-600';
      default: return 'text-gray-600';
    }
  }
  
  function getStatusBg(status: string): string {
    switch (status) {
      case 'at-risk': return 'bg-red-100';
      case 'needs-attention': return 'bg-yellow-100';
      case 'good': return 'bg-green-100';
      default: return 'bg-gray-100';
    }
  }
  
  function getStatusLabel(status: string): string {
    switch (status) {
      case 'at-risk': return 'At Risk';
      case 'needs-attention': return 'Needs Attention';
      case 'good': return 'Good';
      default: return 'Unknown';
    }
  }
  
  function getTrendIcon(trend: string): string {
    switch (trend) {
      case 'improving': return '📈';
      case 'declining': return '📉';
      default: return '➡️';
    }
  }
  
  function getAssignmentTypeIcon(type: string): string {
    switch (type.toLowerCase()) {
      case 'quiz': return '❓';
      case 'assignment': return '📝';
      case 'project': return '🚀';
      default: return '📋';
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
  
  function applyFilters() {
    const params = new URLSearchParams();
    if (selectedTimeFilter !== 'all') params.set('timeFilter', selectedTimeFilter);
    if (selectedCourseFilter !== 'all') params.set('courseFilter', selectedCourseFilter);
    
    const newUrl = params.toString() ? `?${params}` : '';
    goto(`/instructor/analytics${newUrl}`);
  }
</script>

<div class="px-4 py-6 sm:px-0">
  <!-- Header -->
  <div class="mb-8">
    <div class="md:flex md:items-center md:justify-between">
      <div class="min-w-0 flex-1">
        <h1 class="text-3xl font-bold leading-7 text-gray-900 sm:truncate sm:text-4xl sm:tracking-tight">
          Instructor Analytics
        </h1>
        <p class="mt-1 text-sm text-gray-500">
          Comprehensive insights into student performance, assignments, and learning progress
        </p>
      </div>
    </div>
    
    <!-- Filters -->
    <div class="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div>
        <label for="time-filter" class="block text-sm font-medium text-gray-700">Time Period</label>
        <select 
          id="time-filter"
          bind:value={selectedTimeFilter}
          onchange={applyFilters}
          class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
        >
          <option value="all">All Time</option>
          <option value="week">Last Week</option>
          <option value="month">Last Month</option>
          <option value="semester">This Semester</option>
        </select>
      </div>
      
      <div>
        <label for="course-filter" class="block text-sm font-medium text-gray-700">Course</label>
        <select 
          id="course-filter"
          bind:value={selectedCourseFilter}
          onchange={applyFilters}
          class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
        >
          <option value="all">All Courses</option>
          {#each data.courses as course}
            <option value={course.id}>{course.code} - {course.title}</option>
          {/each}
        </select>
      </div>
      
      <div class="flex items-end">
        <button 
          onclick={() => { selectedTimeFilter = 'all'; selectedCourseFilter = 'all'; applyFilters(); }}
          class="w-full rounded-md bg-gray-100 px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-200"
        >
          Clear Filters
        </button>
      </div>
    </div>
  </div>

  <!-- Overall Statistics -->
  <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
    <div class="bg-white overflow-hidden shadow rounded-lg">
      <div class="p-4">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <svg class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div class="ml-3 w-0 flex-1">
            <dl>
              <dt class="text-xs font-medium text-gray-500 truncate">Total Assignments</dt>
              <dd class="text-lg font-semibold text-gray-900">{data.overallStats.totalAssignments}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white overflow-hidden shadow rounded-lg">
      <div class="p-4">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <svg class="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
          </div>
          <div class="ml-3 w-0 flex-1">
            <dl>
              <dt class="text-xs font-medium text-gray-500 truncate">Total Submissions</dt>
              <dd class="text-lg font-semibold text-gray-900">{data.overallStats.totalSubmissions}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white overflow-hidden shadow rounded-lg">
      <div class="p-4">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <svg class="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <div class="ml-3 w-0 flex-1">
            <dl>
              <dt class="text-xs font-medium text-gray-500 truncate">Submission Rate</dt>
              <dd class="text-lg font-semibold text-gray-900">{data.overallStats.submissionRate}%</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white overflow-hidden shadow rounded-lg">
      <div class="p-4">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <svg class="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div class="ml-3 w-0 flex-1">
            <dl>
              <dt class="text-xs font-medium text-gray-500 truncate">Active Students</dt>
              <dd class="text-lg font-semibold text-gray-900">{data.overallStats.activeStudents}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white overflow-hidden shadow rounded-lg">
      <div class="p-4">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <svg class="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 18.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <div class="ml-3 w-0 flex-1">
            <dl>
              <dt class="text-xs font-medium text-gray-500 truncate">At-Risk Students</dt>
              <dd class="text-lg font-semibold text-red-600">{data.overallStats.atRiskStudents}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white overflow-hidden shadow rounded-lg">
      <div class="p-4">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <svg class="h-6 w-6 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div class="ml-3 w-0 flex-1">
            <dl>
              <dt class="text-xs font-medium text-gray-500 truncate">Avg per Assignment</dt>
              <dd class="text-lg font-semibold text-gray-900">{data.overallStats.avgSubmissionsPerAssignment}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Assignment Performance Table -->
  {#if data.assignmentAnalytics.length > 0}
    <div class="bg-white shadow overflow-hidden sm:rounded-md mb-8">
      <div class="px-4 py-5 sm:p-6 border-b border-gray-200">
        <h3 class="text-lg font-medium text-gray-900">Assignment Performance Overview</h3>
        <p class="text-sm text-gray-500">All assignments including quizzes, projects, and submissions</p>
      </div>
      
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assignment</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Targeting</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submissions</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Performance</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Competency</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            {#each data.assignmentAnalytics as assignment}
              <tr class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <span class="text-lg mr-2">{getAssignmentTypeIcon(assignment.type)}</span>
                    <div>
                      <div class="text-sm font-medium text-gray-900">{assignment.title}</div>
                      <div class="text-xs text-gray-500">{assignment.type}</div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {assignment.courseCode}
                  </span>
                  <div class="text-xs text-gray-500 mt-1">{assignment.courseTitle}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm text-gray-900">
                    {assignment.targetingMode === 'ALL_ENROLLED' ? 'All Students' : 'Selected Students'}
                  </div>
                  <div class="text-xs text-gray-500">
                    {assignment.totalTargeted} targeted
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">
                    {assignment.totalSubmissions} / {assignment.totalTargeted}
                  </div>
                  <div class="flex items-center mt-1">
                    <div class="flex-shrink-0 w-16 h-2 bg-gray-200 rounded-full">
                      <div 
                        class="h-2 rounded-full {getPassRateBg(assignment.submissionRate)}" 
                        style="width: {assignment.submissionRate}%"
                      ></div>
                    </div>
                    <span class="ml-2 text-xs {getPassRateColor(assignment.submissionRate)}">
                      {assignment.submissionRate}%
                    </span>
                  </div>
                  {#if assignment.onTimeSubmissions < assignment.totalSubmissions}
                    <div class="text-xs text-orange-600 mt-1">
                      {assignment.onTimeRate}% on time
                    </div>
                  {/if}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  {#if assignment.gradedSubmissions > 0}
                    <div class="text-sm font-medium {getPassRateColor(assignment.avgScore)}">
                      Avg: {assignment.avgScore}%
                    </div>
                    <div class="text-sm {getPassRateColor(assignment.passRate)}">
                      Pass: {assignment.passRate}%
                    </div>
                  {:else}
                    <span class="text-sm text-gray-400">Not graded</span>
                  {/if}
                  
                  {#if assignment.quizAnalytics}
                    <div class="text-xs text-blue-600 mt-1">
                      Quiz: {assignment.quizAnalytics.totalAttempts} attempts
                    </div>
                  {/if}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  {#if assignment.competency}
                    <div class="text-xs">
                      <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                        {assignment.competency}
                      </span>
                      {#if assignment.skillLevel}
                        <div class="mt-1">
                          <span class="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium {getSkillLevelBadgeColor(assignment.skillLevel)}">
                            Level {assignment.skillLevel}
                          </span>
                        </div>
                      {/if}
                    </div>
                  {:else}
                    <span class="text-xs text-gray-400">No competency mapped</span>
                  {/if}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Enhanced Analytics Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Competency Performance -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-4 py-5 sm:p-6 border-b border-gray-200">
          <h3 class="text-lg font-medium text-gray-900">Competency Performance</h3>
          <p class="text-sm text-gray-500">Success rates across all competencies</p>
        </div>
        <div class="p-6">
          {#each data.competencyAnalytics.slice(0, 8) as competency, index}
            <div class="flex items-center justify-between py-3 {index < 7 ? 'border-b border-gray-100' : ''}">
              <div class="flex items-center space-x-3">
                <span class="text-lg">{getTrendIcon(competency.trend)}</span>
                <div>
                  <p class="text-sm font-medium text-gray-900">{competency.competency}</p>
                  <p class="text-xs text-gray-500">{competency.totalAssignments} assignments</p>
                </div>
              </div>
              <div class="text-right">
                <span class="text-sm font-medium {getPassRateColor(competency.successRate)}">
                  {competency.successRate}%
                </span>
                <div class="text-xs text-gray-500">avg {competency.avgScore}%</div>
              </div>
            </div>
          {:else}
            <p class="text-sm text-gray-500 text-center py-8">No competency data available yet.</p>
          {/each}
        </div>
      </div>

      <!-- Student Performance Overview -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-4 py-5 sm:p-6 border-b border-gray-200">
          <h3 class="text-lg font-medium text-gray-900">Student Performance</h3>
          <p class="text-sm text-gray-500">Top and at-risk students</p>
        </div>
        <div class="p-6">
          {#each data.studentAnalytics.slice(0, 8) as student, index}
            <div class="py-4 {index < 7 ? 'border-b border-gray-100' : ''}">
              <div class="flex items-start justify-between">
                <div class="flex items-center space-x-3">
                  <div class="flex-shrink-0">
                    <div class="w-10 h-10 {getStatusBg(student.status)} rounded-full flex items-center justify-center">
                      <span class="text-xs font-medium {getStatusColor(student.status)}">
                        {student.studentName?.substring(0, 2) || 'UN'}
                      </span>
                    </div>
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center space-x-2">
                      <p class="text-sm font-medium text-gray-900 truncate">
                        {student.studentName || 'Unknown Student'}
                      </p>
                      <span class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium {getStatusBg(student.status)} {getStatusColor(student.status)}">
                        {getStatusLabel(student.status)}
                      </span>
                    </div>
                    <div class="flex items-center space-x-4 text-xs text-gray-500">
                      <span>{student.totalSubmissions} submissions</span>
                      <span>•</span>
                      <span>{student.onTimeRate}% on-time</span>
                      {#if student.attendanceMetrics}
                        <span>•</span>
                        <span class="{student.attendanceMetrics.attendanceRate >= 85 ? 'text-green-600' : student.attendanceMetrics.attendanceRate >= 75 ? 'text-yellow-600' : 'text-red-600'}">
                          {student.attendanceMetrics.attendanceRate}% attendance
                        </span>
                      {/if}
                    </div>
                  </div>
                </div>
                <div class="text-right">
                  <div class="text-sm font-medium {getStatusColor(student.status)}">
                    {student.avgScore}% avg
                  </div>
                  {#if student.attendanceMetrics?.lastSeenDate}
                    <div class="text-xs {student.attendanceMetrics.daysSinceLastSeen > 7 ? 'text-red-500' : student.attendanceMetrics.daysSinceLastSeen > 3 ? 'text-yellow-500' : 'text-gray-500'}">
                      Last seen: {student.attendanceMetrics.daysSinceLastSeen}d ago
                    </div>
                  {:else}
                    <div class="text-xs text-red-500">
                      No attendance data
                    </div>
                  {/if}
                </div>
              </div>
            </div>
          {:else}
            <p class="text-sm text-gray-500 text-center py-8">No student data available yet.</p>
          {/each}
        </div>
      </div>

      <!-- Actionable Insights -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-4 py-5 sm:p-6 border-b border-gray-200">
          <h3 class="text-lg font-medium text-gray-900">Actionable Insights</h3>
          <p class="text-sm text-gray-500">Data-driven recommendations for improvement</p>
        </div>
        <div class="p-6">
          <div class="space-y-4">
            {#if data.overallStats.submissionRate < 80}
              <div class="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg">
                <svg class="h-5 w-5 text-yellow-600 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 18.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <div>
                  <p class="text-sm font-medium text-yellow-800">Low Submission Rate</p>
                  <p class="text-sm text-yellow-700">Only {data.overallStats.submissionRate}% submission rate. Consider reviewing assignment difficulty or providing additional support.</p>
                </div>
              </div>
            {/if}

            {#if data.overallStats.atRiskStudents > 0}
              <div class="flex items-start space-x-3 p-3 bg-red-50 rounded-lg">
                <svg class="h-5 w-5 text-red-600 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <div>
                  <p class="text-sm font-medium text-red-800">At-Risk Students Identified</p>
                  <p class="text-sm text-red-700">{data.overallStats.atRiskStudents} students are performing below 60%. Consider targeted interventions.</p>
                </div>
              </div>
            {/if}
            
            <div class="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
              <svg class="h-5 w-5 text-blue-600 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <div>
                <p class="text-sm font-medium text-blue-800">Assignment Targeting Analysis</p>
                <p class="text-sm text-blue-700">Review specific vs. all-student targeting effectiveness in your assignment performance table above.</p>
              </div>
            </div>
            
            <div class="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
              <svg class="h-5 w-5 text-green-600 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              <div>
                <p class="text-sm font-medium text-green-800">Create Learning Resources</p>
                <p class="text-sm text-green-700">Target struggling competencies with additional learning materials and practice exercises.</p>
                <a href="/instructor/learning-resources" class="text-sm text-green-600 hover:text-green-800 font-medium mt-1 inline-block">
                  Manage Resources →
                </a>
              </div>
            </div>
            
            <div class="flex items-start space-x-3 p-3 bg-purple-50 rounded-lg">
              <svg class="h-5 w-5 text-purple-600 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <div>
                <p class="text-sm font-medium text-purple-800">Use Time Filters</p>
                <p class="text-sm text-purple-700">Track performance trends by adjusting the time period filter above to identify patterns.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  {:else}
    <!-- Empty State -->
    <div class="text-center py-12">
      <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
      <h3 class="mt-2 text-sm font-semibold text-gray-900">No assignment data yet</h3>
      <p class="mt-1 text-sm text-gray-500">Get started by creating assignments with AI-powered assessments.</p>
      <div class="mt-6">
        <a
          href="/instructor/assignments"
          class="inline-flex items-center rounded-md bg-purple-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600"
        >
          <svg class="-ml-0.5 mr-1.5 h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
          </svg>
          Create Your First Assignment
        </a>
      </div>
    </div>
  {/if}
    
  <!-- Legacy Quiz Analytics (for backward compatibility if needed) -->
  {#if data.analyticsData.length > 0}
      <div class="mt-8 bg-white shadow overflow-hidden sm:rounded-md">
        <div class="px-4 py-5 sm:p-6 border-b border-gray-200">
          <h3 class="text-lg font-medium text-gray-900">Legacy Quiz Analytics</h3>
          <p class="text-sm text-gray-500">Detailed quiz-specific performance data</p>
        </div>
        
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quiz</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attempts</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pass Rate</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Score</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Weak Areas</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              {#each data.analyticsData as quiz}
                <tr class="hover:bg-gray-50">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900">{quiz.title}</div>
                    <div class="text-sm text-gray-500">{quiz.assignmentTitle}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {quiz.courseCode}
                    </span>
                    <div class="text-sm text-gray-500 mt-1">{quiz.courseTitle}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {quiz.totalAttempts}
                    {#if quiz.passedAttempts > 0}
                      <span class="text-gray-500">({quiz.passedAttempts} passed)</span>
                    {/if}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                      <div class="flex-shrink-0 w-16 h-2 bg-gray-200 rounded-full">
                        <div 
                          class="h-2 rounded-full {getPassRateBg(quiz.passRate)}" 
                          style="width: {quiz.passRate}%"
                        ></div>
                      </div>
                      <span class="ml-2 text-sm font-medium {getPassRateColor(quiz.passRate)}">
                        {quiz.passRate}%
                      </span>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium {getPassRateColor(quiz.avgScore)}">
                    {quiz.avgScore}%
                  </td>
                  <td class="px-6 py-4">
                    {#if quiz.competencyStats.length > 0}
                      <div class="space-y-1">
                        {#each quiz.competencyStats.slice(0, 2) as competency}
                          <div class="flex items-center text-xs">
                            <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800 mr-2">
                              {competency.competency}
                            </span>
                            <span class="text-gray-500">{competency.passRate}% pass rate</span>
                          </div>
                        {/each}
                        {#if quiz.competencyStats.length > 2}
                          <div class="text-xs text-gray-400">
                            +{quiz.competencyStats.length - 2} more
                          </div>
                        {/if}
                      </div>
                    {:else}
                      <span class="text-sm text-gray-400">No data</span>
                    {/if}
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>
    {/if}
</div>