<script lang="ts">
  import type { PageData } from './$types';
  import { goto } from '$app/navigation';
  
  let { data }: { data: PageData } = $props();
  
  // Initialize form state with existing assignment data
  let selectedIndicators = $state(new Set<string>(data.assignment.skill ? [data.assignment.skill.code] : []));
  let expandedDomains = $state(new Set<string>());
  let expandedCompetencies = $state(new Set<string>());
  let assignmentTitle = $state(data.assignment.title);
  let assignmentDescription = $state(data.assignment.description);
  let selectedCourse = $state(data.assignment.courseId);
  let dueDate = $state(data.assignment.dueDate ? new Date(data.assignment.dueDate).toISOString().slice(0, 16) : '');
  let instructions = $state(data.assignment.instructions);
  let isPublished = $state(data.assignment.isPublished);
  let allowLateSubmissions = $state(data.assignment.allowLateSubmissions);
  let isSaving = $state(false);
  
  // Student targeting state
  let targetingMode = $state(data.assignment.targetingMode);
  let selectedStudents = $state(new Set<string>(data.assignment.targets.map(t => t.student.id)));
  let studentSearchTerm = $state('');
  
  // Initialize expanded states if we have existing skill selection
  if (data.assignment.skill) {
    // Find and expand the domain and competency for the existing skill
    data.domains.forEach(domain => {
      domain.competencies.forEach(competency => {
        competency.skills.forEach(skill => {
          if (skill.code === data.assignment.skill?.code) {
            expandedDomains.add(domain.id);
            expandedCompetencies.add(competency.id);
          }
        });
      });
    });
  }
  
  // Toggle functions
  function toggleDomain(domainId: string) {
    if (expandedDomains.has(domainId)) {
      expandedDomains.delete(domainId);
    } else {
      expandedDomains.add(domainId);
    }
    expandedDomains = new Set(expandedDomains);
  }
  
  function toggleCompetency(competencyId: string) {
    if (expandedCompetencies.has(competencyId)) {
      expandedCompetencies.delete(competencyId);
    } else {
      expandedCompetencies.add(competencyId);
    }
    expandedCompetencies = new Set(expandedCompetencies);
  }
  
  function toggleIndicator(skillCode: string) {
    if (selectedIndicators.has(skillCode)) {
      selectedIndicators.delete(skillCode);
    } else {
      selectedIndicators.add(skillCode);
    }
    selectedIndicators = new Set(selectedIndicators);
  }
  
  function getSelectedSkillDetails() {
    const skills: any[] = [];
    data.domains.forEach(domain => {
      domain.competencies.forEach(competency => {
        competency.skills.forEach(skill => {
          if (selectedIndicators.has(skill.code)) {
            skills.push({
              ...skill,
              competencyTitle: competency.title,
              domainTitle: domain.title
            });
          }
        });
      });
    });
    return skills;
  }
  
  function getSkillLevelBadgeColor(level: number) {
    switch (level) {
      case 1: return 'bg-green-100 text-green-800';
      case 2: return 'bg-yellow-100 text-yellow-800';
      case 3: return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
  
  // Student targeting helper functions
  function getSelectedCourseStudents() {
    if (!selectedCourse) return [];
    const course = data.courses.find(c => c.id === selectedCourse);
    return (course as any)?.enrollments?.map((e: any) => e.student) || [];
  }
  
  function getFilteredStudents() {
    const students = getSelectedCourseStudents();
    if (!studentSearchTerm) return students;
    
    const searchLower = studentSearchTerm.toLowerCase();
    return students.filter((student: any) => 
      student.name?.toLowerCase().includes(searchLower) ||
      student.email.toLowerCase().includes(searchLower)
    );
  }
  
  function toggleStudent(studentId: string) {
    if (selectedStudents.has(studentId)) {
      selectedStudents.delete(studentId);
    } else {
      selectedStudents.add(studentId);
    }
    selectedStudents = new Set(selectedStudents);
  }
  
  function selectAllFilteredStudents() {
    const filteredStudents = getFilteredStudents();
    filteredStudents.forEach((student: any) => selectedStudents.add(student.id));
    selectedStudents = new Set(selectedStudents);
  }
  
  function clearSelectedStudents() {
    selectedStudents = new Set();
  }
  
  // Reset student selection when course changes
  function handleCourseChange() {
    selectedStudents = new Set();
    studentSearchTerm = '';
  }
  
  async function saveChanges() {
    if (!assignmentTitle || !instructions || !selectedCourse) {
      alert('Please fill in all required fields: title, instructions, and course.');
      return;
    }
    
    if (targetingMode === 'SPECIFIC' && selectedStudents.size === 0) {
      alert('Please select at least one student for specific targeting, or choose "All Students".');
      return;
    }
    
    isSaving = true;
    
    try {
      const response = await fetch(`/api/assignments/${data.assignment.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: assignmentTitle,
          description: assignmentDescription,
          instructions: instructions,
          courseId: selectedCourse,
          dueDate: dueDate || null,
          isPublished,
          allowLateSubmissions,
          selectedIndicators: Array.from(selectedIndicators),
          targetingMode,
          selectedStudents: targetingMode === 'SPECIFIC' ? Array.from(selectedStudents) : []
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update assignment');
      }
      
      const result = await response.json();
      
      // Show success message and redirect to view page
      alert('Assignment updated successfully!');
      goto(`/instructor/assignments/${data.assignment.id}`);
      
    } catch (error: any) {
      console.error('Error updating assignment:', error);
      alert(`Failed to update assignment: ${error.message || 'Unknown error'}`);
    } finally {
      isSaving = false;
    }
  }
  
  function cancelEdit() {
    goto(`/instructor/assignments/${data.assignment.id}`);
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
        <li>
          <a href="/instructor/assignments/{data.assignment.id}" class="text-purple-600 hover:text-purple-500">
            {data.assignment.title}
          </a>
        </li>
        <li>
          <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd" />
          </svg>
        </li>
        <li class="text-gray-900">Edit</li>
      </ol>
    </nav>

    <div class="md:flex md:items-center md:justify-between">
      <div class="min-w-0 flex-1">
        <h1 class="text-3xl font-bold leading-7 text-gray-900 sm:truncate sm:text-4xl sm:tracking-tight">
          Edit Assignment
        </h1>
        <p class="mt-1 text-sm text-gray-500">
          Modify assignment details, content, and targeting
        </p>
      </div>
    </div>
  </div>

  <!-- Edit Form -->
  <div class="bg-white shadow sm:rounded-lg">
    <div class="px-4 py-5 sm:p-6">
      <!-- Basic Assignment Info -->
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 mb-6">
        <div>
          <label for="title" class="block text-sm font-medium text-gray-700">Assignment Title *</label>
          <input 
            type="text" 
            id="title"
            bind:value={assignmentTitle}
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
            placeholder="Enter assignment title"
          />
        </div>
        <div>
          <label for="course" class="block text-sm font-medium text-gray-700">Course *</label>
          <select 
            id="course"
            bind:value={selectedCourse}
            onchange={handleCourseChange}
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
          >
            <option value="">Select a course</option>
            {#each data.courses as course}
              <option value={course.id}>{course.code} - {course.title}</option>
            {/each}
          </select>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 mb-6">
        <div>
          <label for="due-date" class="block text-sm font-medium text-gray-700">Due Date</label>
          <input 
            type="datetime-local" 
            id="due-date"
            bind:value={dueDate}
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
          />
        </div>
        <div class="flex items-center space-x-6 mt-6">
          <div class="flex items-center">
            <input 
              type="checkbox" 
              id="is-published"
              bind:checked={isPublished}
              class="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <label for="is-published" class="ml-2 block text-sm text-gray-900">
              Published
            </label>
          </div>
          <div class="flex items-center">
            <input 
              type="checkbox" 
              id="allow-late"
              bind:checked={allowLateSubmissions}
              class="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <label for="allow-late" class="ml-2 block text-sm text-gray-900">
              Allow Late Submissions
            </label>
          </div>
        </div>
      </div>

      <div class="mb-6">
        <label for="description" class="block text-sm font-medium text-gray-700">Description</label>
        <textarea 
          id="description"
          bind:value={assignmentDescription}
          rows="3"
          class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
          placeholder="Describe the assignment objectives and requirements"
        ></textarea>
      </div>

      <!-- Instructions -->
      <div class="mb-6">
        <label for="instructions" class="block text-sm font-medium text-gray-700">Assignment Instructions *</label>
        <textarea 
          id="instructions"
          bind:value={instructions}
          rows="10"
          class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm font-mono"
          placeholder="Enter the assignment instructions and content..."
        ></textarea>
      </div>

      <!-- Student Targeting Section -->
      {#if selectedCourse}
        <div class="mb-6">
          <h4 class="text-md font-medium text-gray-900 mb-4">Student Targeting</h4>
          
          <!-- Targeting Mode Selection -->
          <div class="mb-4">
            <fieldset>
              <legend class="sr-only">Select targeting mode</legend>
              <div class="space-y-3">
                <div class="flex items-center">
                  <input 
                    id="all-students"
                    type="radio" 
                    bind:group={targetingMode}
                    value="ALL_ENROLLED"
                    class="h-4 w-4 border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                  <label for="all-students" class="ml-3 block text-sm font-medium text-gray-700">
                    All Students
                    <span class="text-gray-500 font-normal">
                      (Assign to all {getSelectedCourseStudents().length} enrolled students)
                    </span>
                  </label>
                </div>
                <div class="flex items-center">
                  <input 
                    id="specific-students"
                    type="radio" 
                    bind:group={targetingMode}
                    value="SPECIFIC"
                    class="h-4 w-4 border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                  <label for="specific-students" class="ml-3 block text-sm font-medium text-gray-700">
                    Specific Students
                    <span class="text-gray-500 font-normal">
                      (Select individual students)
                    </span>
                  </label>
                </div>
              </div>
            </fieldset>
          </div>

          <!-- Student Selection Interface -->
          {#if targetingMode === 'SPECIFIC'}
            <div class="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <!-- Search and Controls -->
              <div class="mb-4">
                <div class="flex items-center justify-between mb-3">
                  <div class="flex-1 max-w-md">
                    <label for="student-search" class="sr-only">Search students</label>
                    <div class="relative">
                      <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg class="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fill-rule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clip-rule="evenodd" />
                        </svg>
                      </div>
                      <input 
                        id="student-search"
                        type="text" 
                        bind:value={studentSearchTerm}
                        placeholder="Search by name or email..."
                        class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                      />
                    </div>
                  </div>
                  <div class="ml-4 flex space-x-2">
                    <button 
                      type="button"
                      onclick={selectAllFilteredStudents}
                      disabled={getFilteredStudents().length === 0}
                      class="text-sm text-purple-600 hover:text-purple-500 disabled:text-gray-400 disabled:cursor-not-allowed"
                    >
                      Select All
                    </button>
                    <span class="text-gray-300">|</span>
                    <button 
                      type="button"
                      onclick={clearSelectedStudents}
                      disabled={selectedStudents.size === 0}
                      class="text-sm text-purple-600 hover:text-purple-500 disabled:text-gray-400 disabled:cursor-not-allowed"
                    >
                      Clear All
                    </button>
                  </div>
                </div>
                
                <!-- Selected Count -->
                <p class="text-sm text-gray-600">
                  {selectedStudents.size} of {getSelectedCourseStudents().length} students selected
                </p>
              </div>

              <!-- Student List -->
              <div class="max-h-48 overflow-y-auto space-y-2">
                {#each getFilteredStudents() as student}
                  <label class="flex items-center p-2 rounded hover:bg-white transition-colors cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={selectedStudents.has(student.id)}
                      onchange={() => toggleStudent(student.id)}
                      class="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                    />
                    <div class="ml-3 min-w-0 flex-1">
                      <div class="text-sm font-medium text-gray-900">
                        {student.name || 'Unnamed Student'}
                      </div>
                      <div class="text-sm text-gray-500">
                        {student.email}
                      </div>
                    </div>
                  </label>
                {:else}
                  <div class="text-center py-4">
                    <p class="text-sm text-gray-500">
                      {studentSearchTerm ? 'No students match your search.' : 'No students enrolled in this course.'}
                    </p>
                  </div>
                {/each}
              </div>
            </div>
          {/if}
        </div>
      {/if}

      <!-- Indicator Selection -->
      <div class="mb-6">
        <h4 class="text-md font-medium text-gray-900 mb-4">
          Select Competency Indicators ({selectedIndicators.size} selected)
        </h4>
        
        {#if selectedIndicators.size > 0}
          <div class="mb-4 p-3 bg-purple-50 rounded-lg">
            <h5 class="text-sm font-medium text-purple-900 mb-2">Selected Indicators:</h5>
            <div class="space-y-1">
              {#each getSelectedSkillDetails() as skill}
                <div class="flex items-center justify-between text-sm">
                  <span class="text-purple-700">
                    <span class="font-mono font-medium">{skill.code}</span> 
                    <span class="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium {getSkillLevelBadgeColor(skill.level)}">
                      Level {skill.level}
                    </span>
                    {skill.title}
                  </span>
                  <button 
                    onclick={() => toggleIndicator(skill.code)}
                    class="text-purple-600 hover:text-purple-800"
                    aria-label="Remove {skill.code}"
                  >
                    <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              {/each}
            </div>
          </div>
        {/if}

        <!-- Competency Framework Browser -->
        <div class="max-h-96 overflow-y-auto border border-gray-200 rounded-lg">
          {#each data.domains as domain}
            <div class="border-b border-gray-200 last:border-b-0">
              <button
                onclick={() => toggleDomain(domain.id)}
                class="w-full px-4 py-3 text-left hover:bg-gray-50 focus:outline-none focus:bg-gray-50"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-3">
                    <svg class="h-5 w-5 text-gray-400 transition-transform {expandedDomains.has(domain.id) ? 'rotate-90' : ''}" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd" />
                    </svg>
                    <span class="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-sm font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                      {domain.code}
                    </span>
                    <span class="font-medium text-gray-900">{domain.title}</span>
                  </div>
                </div>
              </button>

              {#if expandedDomains.has(domain.id)}
                <div class="px-8 pb-2">
                  {#each domain.competencies as competency}
                    <div class="mb-2">
                      <button
                        onclick={() => toggleCompetency(competency.id)}
                        class="w-full px-3 py-2 text-left hover:bg-gray-50 rounded-md"
                      >
                        <div class="flex items-center space-x-2">
                          <svg class="h-4 w-4 text-gray-400 transition-transform {expandedCompetencies.has(competency.id) ? 'rotate-90' : ''}" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd" />
                          </svg>
                          <span class="inline-flex items-center rounded-md bg-purple-50 px-2 py-1 text-xs font-medium text-purple-700 ring-1 ring-inset ring-purple-700/10">
                            {competency.code}
                          </span>
                          <span class="text-sm font-medium text-gray-800">{competency.title}</span>
                        </div>
                      </button>

                      {#if expandedCompetencies.has(competency.id)}
                        <div class="ml-6 mt-2 space-y-2">
                          {#each competency.skills as skill}
                            <label class="flex items-start space-x-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={selectedIndicators.has(skill.code)}
                                onchange={() => toggleIndicator(skill.code)}
                                class="mt-1 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                              />
                              <div class="min-w-0 flex-1">
                                <div class="flex items-center space-x-2 mb-1">
                                  <span class="inline-flex items-center rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700 ring-1 ring-inset ring-gray-700/10">
                                    {skill.code}
                                  </span>
                                  <span class="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium {getSkillLevelBadgeColor(skill.level)}">
                                    Level {skill.level}
                                  </span>
                                </div>
                                <p class="text-sm font-medium text-gray-900">{skill.title}</p>
                                <p class="text-xs text-gray-600 mt-1"><strong>Indicator:</strong> {skill.indicator}</p>
                                <p class="text-xs text-gray-500 mt-1"><strong>Assessment:</strong> {skill.assessment}</p>
                              </div>
                            </label>
                          {/each}
                        </div>
                      {/if}
                    </div>
                  {/each}
                </div>
              {/if}
            </div>
          {/each}
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex justify-end space-x-3 pt-6">
        <button 
          onclick={cancelEdit}
          class="rounded-md bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button 
          onclick={saveChanges}
          disabled={isSaving || !assignmentTitle || !instructions || !selectedCourse || (targetingMode === 'SPECIFIC' && selectedStudents.size === 0)}
          class="rounded-md bg-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {#if isSaving}
            <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Saving...
          {:else}
            Save Changes
          {/if}
        </button>
      </div>
    </div>
  </div>
</div>