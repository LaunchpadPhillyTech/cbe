<script lang="ts">
  import type { PageData } from './$types';
  import { goto } from '$app/navigation';
  import { enhance } from '$app/forms';
  
  let { data }: { data: PageData } = $props();
  
  // State management
  let isMarkingAttendance = $state(false);
  let currentDate = $state(data.selectedDate);
  let selectedCourseId = $state(data.selectedCourse?.id || '');
  let showCommentModal = $state(false);
  let commentingStudent = $state<string | null>(null);
  let currentComment = $state('');
  
  // Calendar state
  let calendarDate = $state(new Date(data.selectedDate));
  
  // Quick actions state
  let quickActionStatus = $state('PRESENT');
  let selectedStudents = $state(new Set<string>());
  
  // Update URL when filters change
  function updateFilters() {
    const params = new URLSearchParams();
    params.set('courseId', selectedCourseId);
    params.set('date', currentDate);
    goto(`?${params.toString()}`, { replaceState: true });
  }
  
  // Calendar functions
  function generateCalendarDays() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const current = new Date(startDate);
    
    for (let i = 0; i < 42; i++) {
      const dateStr = current.toISOString().split('T')[0];
      const hasAttendance = data.attendanceDates.some(d => d.date === dateStr);
      const isCurrentMonth = current.getMonth() === month;
      const isToday = dateStr === new Date().toISOString().split('T')[0];
      const isSelected = dateStr === currentDate;
      
      days.push({
        date: new Date(current),
        dateStr,
        day: current.getDate(),
        hasAttendance,
        isCurrentMonth,
        isToday,
        isSelected
      });
      
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  }
  
  function selectDate(dateStr: string) {
    currentDate = dateStr;
    showCalendar = false;
    updateFilters();
  }
  
  function previousMonth() {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    calendarDate = new Date(calendarDate);
  }
  
  function nextMonth() {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    calendarDate = new Date(calendarDate);
  }
  
  // Attendance marking functions
  function getStatusColor(status: string | null) {
    switch (status) {
      case 'PRESENT': return 'bg-green-100 text-green-800 ring-green-600/20';
      case 'ABSENT': return 'bg-red-100 text-red-800 ring-red-600/20';
      case 'LATE': return 'bg-yellow-100 text-yellow-800 ring-yellow-600/20';
      case 'EXCUSED': return 'bg-blue-100 text-blue-800 ring-blue-600/20';
      default: return 'bg-gray-100 text-gray-800 ring-gray-600/20';
    }
  }
  
  function getStatusIcon(status: string | null) {
    switch (status) {
      case 'PRESENT': return '✓';
      case 'ABSENT': return '✗';
      case 'LATE': return '⏰';
      case 'EXCUSED': return '📋';
      default: return '—';
    }
  }
  
  function toggleStudentSelection(studentId: string) {
    if (selectedStudents.has(studentId)) {
      selectedStudents.delete(studentId);
    } else {
      selectedStudents.add(studentId);
    }
    selectedStudents = new Set(selectedStudents);
  }
  
  function selectAllStudents() {
    if (selectedStudents.size === data.studentsWithAttendance.length) {
      selectedStudents.clear();
    } else {
      selectedStudents = new Set(data.studentsWithAttendance.map(s => s.id));
    }
  }
  
  // Comment and email functions
  function showCommentDialog(studentId: string, currentNotes = '') {
    commentingStudent = studentId;
    currentComment = currentNotes;
    showCommentModal = true;
  }
  
  function closeCommentModal() {
    showCommentModal = false;
    commentingStudent = null;
    currentComment = '';
  }
  
  // Form enhancement function
  function handleSubmit() {
    isMarkingAttendance = true;
    return async ({ result, update }: { result: any, update: () => Promise<void> }) => {
      isMarkingAttendance = false;
      if (result.type === 'success') {
        await update();
        // Clear selected students after successful submission
        selectedStudents.clear();
        selectedStudents = new Set();
      }
    };
  }
  
  // Format date for display
  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
  
  function formatDateShort(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  }
  
  // Get month name
  function getMonthName(date: Date) {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }
</script>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <div class="bg-white shadow-sm border-b">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center py-6">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Attendance</h1>
          <p class="text-sm text-gray-600 mt-1">
            Track daily attendance for your courses
          </p>
        </div>
        
        <!-- Course Selector -->
        <div class="flex items-center space-x-4">
          <div class="min-w-0 flex-1">
            <label for="course-select" class="sr-only">Select Course</label>
            <select
              id="course-select"
              bind:value={selectedCourseId}
              onchange={updateFilters}
              class="block w-full rounded-lg border-0 py-2.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-teal-600 sm:text-sm sm:leading-6"
            >
              {#each data.courses as course}
                <option value={course.id}>{course.code} - {course.title}</option>
              {/each}
            </select>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      <!-- Calendar Sidebar -->
      <div class="lg:col-span-1">
        <div class="bg-white rounded-lg shadow-sm border">
          <div class="p-6">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-lg font-medium text-gray-900">Calendar</h2>
              <div class="flex items-center space-x-1">
                <button
                  onclick={previousMonth}
                  class="p-2 hover:bg-gray-100 rounded-lg"
                  aria-label="Previous month"
                >
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button
                  onclick={nextMonth}
                  class="p-2 hover:bg-gray-100 rounded-lg"
                  aria-label="Next month"
                >
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div class="text-center mb-4">
              <h3 class="text-sm font-medium text-gray-900">{getMonthName(calendarDate)}</h3>
            </div>
            
            <!-- Calendar Grid -->
            <div class="grid grid-cols-7 gap-1 text-center text-xs">
              <!-- Weekday headers -->
              {#each ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as day}
                <div class="p-2 text-gray-500 font-medium">{day}</div>
              {/each}
              
              <!-- Calendar days -->
              {#each generateCalendarDays() as day}
                <button
                  onclick={() => selectDate(day.dateStr)}
                  class="p-2 text-sm relative hover:bg-gray-100 rounded-md transition-colors {
                    day.isSelected 
                      ? 'bg-teal-600 text-white hover:bg-teal-700' 
                      : day.isToday 
                        ? 'bg-teal-100 text-teal-800 font-medium' 
                        : day.isCurrentMonth 
                          ? 'text-gray-900' 
                          : 'text-gray-400'
                  }"
                >
                  {day.day}
                  {#if day.hasAttendance}
                    <div class="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-green-500 rounded-full"></div>
                  {/if}
                </button>
              {/each}
            </div>
            
            <div class="mt-4 pt-4 border-t border-gray-200">
              <div class="text-xs text-gray-600">
                <div class="flex items-center justify-between mb-2">
                  <span>Selected Date:</span>
                  <span class="font-medium">{formatDateShort(currentDate)}</span>
                </div>
                <div class="flex items-center space-x-2">
                  <div class="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Has attendance data</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Stats -->
        <div class="mt-6 bg-white rounded-lg shadow-sm border p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Today's Summary</h3>
          <div class="space-y-3">
            <div class="flex justify-between items-center">
              <span class="text-sm text-gray-600">Present</span>
              <span class="text-sm font-medium text-green-600">{data.attendanceStats.present}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-sm text-gray-600">Absent</span>
              <span class="text-sm font-medium text-red-600">{data.attendanceStats.absent}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-sm text-gray-600">Late</span>
              <span class="text-sm font-medium text-yellow-600">{data.attendanceStats.late}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-sm text-gray-600">Excused</span>
              <span class="text-sm font-medium text-blue-600">{data.attendanceStats.excused}</span>
            </div>
            <div class="flex justify-between items-center pt-3 border-t">
              <span class="text-sm font-medium text-gray-900">Attendance Rate</span>
              <span class="text-sm font-bold text-teal-600">{data.attendanceStats.attendanceRate}%</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="lg:col-span-2">
        <div class="bg-white rounded-lg shadow-sm border">
          <!-- Header -->
          <div class="px-6 py-4 border-b border-gray-200">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-lg font-medium text-gray-900">
                  {data.selectedCourse?.code} - {data.selectedCourse?.title}
                </h2>
                <p class="text-sm text-gray-600 mt-1">
                  {formatDate(currentDate)} • {data.attendanceStats.total} students
                </p>
              </div>
              
              <!-- Quick Actions -->
              <div class="flex items-center space-x-3">
                <div class="flex items-center space-x-2">
                  <label for="quick-status" class="text-sm text-gray-600">Quick mark:</label>
                  <select id="quick-status" bind:value={quickActionStatus} class="text-sm border-gray-300 rounded-md">
                    <option value="PRESENT">Present</option>
                    <option value="ABSENT">Absent</option>
                    <option value="LATE">Late</option>
                    <option value="EXCUSED">Excused</option>
                  </select>
                </div>
                <button
                  onclick={selectAllStudents}
                  class="text-sm text-teal-600 hover:text-teal-700 font-medium"
                >
                  {selectedStudents.size === data.studentsWithAttendance.length ? 'Deselect All' : 'Select All'}
                </button>
              </div>
            </div>
          </div>

          <!-- Student List -->
          <div class="divide-y divide-gray-200">
            {#each data.studentsWithAttendance as student}
              <div class="p-4 hover:bg-gray-50 transition-colors">
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-4">
                    <input
                      type="checkbox"
                      checked={selectedStudents.has(student.id)}
                      onchange={() => toggleStudentSelection(student.id)}
                      class="w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                    />
                    
                    <div class="flex items-center space-x-3">
                      <div class="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                        <span class="text-sm font-medium text-teal-800">
                          {(student.name || 'Unknown').charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p class="text-sm font-medium text-gray-900">{student.name || 'Unknown'}</p>
                        <p class="text-xs text-gray-500">{student.email}</p>
                      </div>
                    </div>
                  </div>

                  <!-- Attendance Status Buttons -->
                  <div class="flex items-center space-x-2">
                    <div class="flex bg-gray-100 rounded-lg p-1">
                      {#each [
                        { status: 'PRESENT', label: 'Present', icon: '✓', color: 'green' },
                        { status: 'LATE', label: 'Late', icon: '⏰', color: 'yellow' },
                        { status: 'ABSENT', label: 'Absent', icon: '✗', color: 'red' },
                        { status: 'EXCUSED', label: 'Excused', icon: '📋', color: 'blue' }
                      ] as option}
                        <form method="POST" action="?/markAttendance" use:enhance={handleSubmit}>
                          <input type="hidden" name="studentId" value={student.id} />
                          <input type="hidden" name="courseId" value={data.selectedCourse?.id} />
                          <input type="hidden" name="date" value={currentDate} />
                          <input type="hidden" name="status" value={option.status} />
                          
                          <button
                            type="submit"
                            disabled={isMarkingAttendance}
                            class="px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 {
                              student.status === option.status
                                ? option.color === 'green' ? 'bg-green-600 text-white shadow-sm'
                                  : option.color === 'yellow' ? 'bg-yellow-500 text-white shadow-sm'
                                  : option.color === 'red' ? 'bg-red-600 text-white shadow-sm'
                                  : 'bg-blue-600 text-white shadow-sm'
                                : 'text-gray-600 hover:bg-white hover:text-gray-900 hover:shadow-sm'
                            }"
                            title={option.label}
                          >
                            <span class="sr-only">{option.label}</span>
                            {option.icon}
                          </button>
                        </form>
                      {/each}
                    </div>
                    
                    <!-- Current Status Display -->
                    <div class="ml-4">
                      <span class="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset {getStatusColor(student.status)}">
                        {getStatusIcon(student.status)} {student.status || 'Not marked'}
                      </span>
                      {#if student.markedAt}
                        <p class="text-xs text-gray-400 mt-1">
                          Marked {new Date(student.markedAt).toLocaleTimeString('en-US', { 
                            hour: 'numeric', 
                            minute: '2-digit' 
                          })}
                        </p>
                      {/if}
                    </div>
                    
                    <!-- Action Buttons -->
                    <div class="flex items-center space-x-2 ml-4">
                      <!-- Comment Button -->
                      <button
                        onclick={() => showCommentDialog(student.id, student.notes || '')}
                        class="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100"
                        title="Add comment"
                      >
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                        </svg>
                      </button>
                      
                      <!-- Email Button (show for absent/late students) -->
                      {#if student.status === 'ABSENT' || student.status === 'LATE'}
                        <form method="POST" action="?/emailStudent" use:enhance={handleSubmit}>
                          <input type="hidden" name="studentId" value={student.id} />
                          <input type="hidden" name="courseId" value={data.selectedCourse?.id} />
                          <input type="hidden" name="date" value={currentDate} />
                          <input type="hidden" name="status" value={student.status} />
                          <button
                            type="submit"
                            class="p-1.5 text-gray-400 hover:text-blue-600 rounded-md hover:bg-blue-50"
                            title="Email student about absence"
                          >
                            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                          </button>
                        </form>
                      {/if}
                    </div>
                  </div>
                </div>
                
                <!-- Notes Section -->
                {#if student.notes}
                  <div class="mt-2 ml-14">
                    <p class="text-xs text-gray-600 bg-gray-50 rounded-md px-2 py-1">
                      💬 {student.notes}
                    </p>
                  </div>
                {/if}
              </div>
            {/each}
            
            {#if data.studentsWithAttendance.length === 0}
              <div class="p-8 text-center">
                <div class="text-gray-400 mb-2">
                  <svg class="w-12 h-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-2.239" />
                  </svg>
                </div>
                <h3 class="text-sm font-medium text-gray-900">No students enrolled</h3>
                <p class="text-xs text-gray-600 mt-1">
                  This course doesn't have any enrolled students yet.
                </p>
              </div>
            {/if}
          </div>
        </div>

        <!-- Quick Mark Selected Students -->
        {#if selectedStudents.size > 0}
          <div class="mt-4 bg-teal-50 border border-teal-200 rounded-lg p-4">
            <div class="flex items-center justify-between">
              <p class="text-sm text-teal-800">
                {selectedStudents.size} student{selectedStudents.size === 1 ? '' : 's'} selected
              </p>
              
              <form method="POST" action="?/markAttendance" use:enhance={handleSubmit}>
                {#each Array.from(selectedStudents) as studentId}
                  <input type="hidden" name="studentId" value={studentId} />
                {/each}
                <input type="hidden" name="courseId" value={data.selectedCourse?.id} />
                <input type="hidden" name="date" value={currentDate} />
                <input type="hidden" name="status" value={quickActionStatus} />
                
                <button
                  type="submit"
                  disabled={isMarkingAttendance}
                  class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50"
                >
                  {#if isMarkingAttendance}
                    <svg class="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Marking...
                  {:else}
                    Mark as {quickActionStatus.toLowerCase()}
                  {/if}
                </button>
              </form>
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>

<!-- Comment Modal -->
{#if showCommentModal && commentingStudent}
  <div class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onclick={closeCommentModal}></div>
      
      <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
      
      <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
        <div>
          <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100">
            <svg class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
            </svg>
          </div>
          <div class="mt-3 text-center sm:mt-5">
            <h3 class="text-lg leading-6 font-medium text-gray-900" id="modal-title">
              Add Comment
            </h3>
            <div class="mt-2">
              <p class="text-sm text-gray-500">
                Add a comment for this student's attendance record.
              </p>
            </div>
          </div>
        </div>
        
        <form method="POST" action="?/addComment" use:enhance={handleSubmit} class="mt-5 sm:mt-6">
          <input type="hidden" name="studentId" value={commentingStudent} />
          <input type="hidden" name="courseId" value={data.selectedCourse?.id} />
          <input type="hidden" name="date" value={currentDate} />
          
          <div>
            <label for="comment" class="block text-sm font-medium text-gray-700">Comment</label>
            <textarea
              id="comment"
              name="comment"
              rows="4"
              bind:value={currentComment}
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Enter your comment here..."
            ></textarea>
          </div>
          
          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              type="submit"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:col-start-2 sm:text-sm"
            >
              Save Comment
            </button>
            <button
              type="button"
              onclick={closeCommentModal}
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}