<script lang="ts">
  import type { PageData } from './$types';
  
  let { data }: { data: PageData } = $props();
  
  // State management
  let showCreateForm = $state(false);
  let selectedIndicators = $state(new Set<string>());
  let expandedDomains = $state(new Set<string>());
  let expandedCompetencies = $state(new Set<string>());
  let assessmentType = $state('quiz');
  let assignmentTitle = $state('');
  let assignmentDescription = $state('');
  let selectedCourse = $state('');
  let dueDate = $state('');
  let isGenerating = $state(false);
  let generatedContent = $state('');
  let createInteractiveQuiz = $state(false);
  let isEditingContent = $state(false);
  let editableContent = $state('');
  let isSaving = $state(false);
  let generatedQuiz = $state<any>(null);
  
  // Student targeting state
  let targetingMode = $state('ALL_ENROLLED');
  let selectedStudents = $state(new Set<string>());
  let studentSearchTerm = $state('');
  
  // Delete assignment state
  let showDeleteModal = $state(false);
  let assignmentToDelete = $state<any>(null);
  let deleteConfirmationText = $state('');
  let isDeleting = $state(false);
  
  // Toggle functions with proper reactivity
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
  
  async function generateAssessment() {
    if (selectedIndicators.size === 0 || !assignmentTitle || !selectedCourse) {
      alert('Please fill in all required fields and select at least one indicator.');
      return;
    }
    
    if (targetingMode === 'SPECIFIC' && selectedStudents.size === 0) {
      alert('Please select at least one student for specific targeting, or choose "All Students".');
      return;
    }
    
    isGenerating = true;
    
    try {
      const response = await fetch('/api/generate-assessment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          assignmentTitle,
          assignmentDescription,
          assessmentType,
          selectedIndicators: Array.from(selectedIndicators),
          courseId: selectedCourse,
          dueDate: dueDate || null,
          createInteractiveQuiz
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to generate assessment');
      }
      
      const result = await response.json();
      generatedContent = result.assessmentContent;
      generatedQuiz = result.quiz;
      editableContent = result.assessmentContent; // Initialize editable content
      
      // Show success message
      alert('Assessment generated successfully!');
      
    } catch (error) {
      console.error('Error generating assessment:', error);
      alert('Failed to generate assessment. Please try again.');
    } finally {
      isGenerating = false;
    }
  }
  
  function generateMockAssessment(skills: any[], type: string) {
    const skillList = skills.map(skill => 
      `${skill.code} (Level ${skill.level}): ${skill.title} - ${skill.indicator}`
    ).join('\n');
    
    return `# ${assignmentTitle}

## Assessment Type: ${type.charAt(0).toUpperCase() + type.slice(1)}

## Selected Competency Indicators:
${skillList}

## Generated ${type === 'quiz' ? 'Quiz Questions' : 'Assignment Tasks'}:

${skills.map((skill, index) => {
  if (type === 'quiz') {
    return `**Question ${index + 1} (${skill.code} - Level ${skill.level})**
${generateQuizQuestion(skill)}

`;
  } else {
    return `**Task ${index + 1} (${skill.code} - Level ${skill.level})**
${generateAssignmentTask(skill)}

`;
  }
}).join('')}

## Assessment Criteria:
Each indicator will be evaluated based on the defined assessment criteria:
${skills.map(skill => `- ${skill.code}: ${skill.assessment}`).join('\n')}

*Generated with AI assistance*`;
  }
  
  function generateQuizQuestion(skill: any) {
    const templates = {
      1: `Multiple Choice: Which of the following best demonstrates "${skill.title}"?
A) [Option A]
B) [Option B] 
C) [Option C]
D) [Option D]`,
      2: `Short Answer: Explain how you would "${skill.indicator.toLowerCase()}" in a real-world scenario.`,
      3: `Essay: Analyze and evaluate different approaches to "${skill.indicator.toLowerCase()}". Provide examples and justify your reasoning.`
    };
    return templates[skill.level as keyof typeof templates] || templates[2];
  }
  
  function generateAssignmentTask(skill: any) {
    const templates = {
      1: `Create a basic example that demonstrates "${skill.indicator.toLowerCase()}". Document your approach and explain the key concepts.`,
      2: `Develop a practical solution that shows "${skill.indicator.toLowerCase()}". Include documentation and explain your design decisions.`,
      3: `Design and implement a comprehensive solution that exemplifies "${skill.indicator.toLowerCase()}". Analyze alternatives, justify your approach, and evaluate the results.`
    };
    return templates[skill.level as keyof typeof templates] || templates[2];
  }
  
  function editContent() {
    isEditingContent = true;
  }
  
  function cancelEdit() {
    isEditingContent = false;
    editableContent = generatedContent; // Reset to original content
  }
  
  function saveContentChanges() {
    generatedContent = editableContent;
    isEditingContent = false;
    alert('Content changes saved!');
  }
  
  async function saveAssignment() {
    if (!generatedContent) {
      alert('No content to save. Please generate an assessment first.');
      return;
    }
    
    isSaving = true;
    
    try {
      // Create assignment data
      const assignmentData = {
        title: assignmentTitle,
        description: assignmentDescription,
        content: generatedContent,
        courseId: selectedCourse,
        dueDate: dueDate || null,
        isPublished: true, // Mark as published when saved
        assessmentType,
        selectedIndicators: Array.from(selectedIndicators),
        hasQuiz: !!generatedQuiz,
        targetingMode,
        selectedStudents: targetingMode === 'SPECIFIC' ? Array.from(selectedStudents) : []
      };
      
      const response = await fetch('/api/assignments/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(assignmentData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to save assignment');
      }
      
      const result = await response.json();
      
      // Show success message and optionally redirect
      alert('Assignment saved and published successfully!');
      
      // Reset form and go back to list view
      resetForm();
      
      // Optionally reload the page to show the new assignment
      window.location.reload();
      
    } catch (error) {
      console.error('Error saving assignment:', error);
      alert('Failed to save assignment. Please try again.');
    } finally {
      isSaving = false;
    }
  }

  function resetForm() {
    showCreateForm = false;
    selectedIndicators = new Set();
    expandedDomains = new Set();
    expandedCompetencies = new Set();
    assessmentType = 'quiz';
    assignmentTitle = '';
    assignmentDescription = '';
    selectedCourse = '';
    dueDate = '';
    generatedContent = '';
    createInteractiveQuiz = false;
    isEditingContent = false;
    editableContent = '';
    generatedQuiz = null;
    targetingMode = 'ALL_ENROLLED';
    selectedStudents = new Set();
    studentSearchTerm = '';
  }
  
  // Delete assignment functions
  function confirmDeleteAssignment(assignment: any) {
    assignmentToDelete = assignment;
    deleteConfirmationText = '';
    showDeleteModal = true;
  }
  
  function cancelDelete() {
    showDeleteModal = false;
    assignmentToDelete = null;
    deleteConfirmationText = '';
  }
  
  async function deleteAssignment() {
    if (!assignmentToDelete || deleteConfirmationText !== assignmentToDelete.title) {
      alert('Please type the exact assignment title to confirm deletion.');
      return;
    }
    
    isDeleting = true;
    
    try {
      const response = await fetch(`/api/assignments/${assignmentToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete assignment');
      }
      
      // Show success message and reload the page
      alert('Assignment deleted successfully!');
      window.location.reload();
      
    } catch (error: any) {
      console.error('Error deleting assignment:', error);
      alert(`Failed to delete assignment: ${error.message || 'Unknown error'}`);
    } finally {
      isDeleting = false;
      cancelDelete();
    }
  }
</script>

<div class="px-4 py-6 sm:px-0">
  <!-- Header -->
  <div class="mb-8">
    <div class="md:flex md:items-center md:justify-between">
      <div class="min-w-0 flex-1">
        <h1 class="text-3xl font-bold leading-7 text-gray-900 sm:truncate sm:text-4xl sm:tracking-tight">
          Assignment Management
        </h1>
        <p class="mt-1 text-sm text-gray-500">
          Create AI-powered assessments mapped to competency indicators
        </p>
      </div>
      <div class="mt-4 flex md:ml-4 md:mt-0">
        <button 
          onclick={() => showCreateForm = true}
          class="inline-flex items-center rounded-md bg-purple-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600"
        >
          <svg class="-ml-0.5 mr-1.5 h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
          </svg>
          Create Assessment
        </button>
      </div>
    </div>
  </div>

  {#if showCreateForm}
    <!-- Assessment Creation Form -->
    <div class="mb-8 bg-white shadow sm:rounded-lg">
      <div class="px-4 py-5 sm:p-6">
        <div class="mb-6 flex items-center justify-between">
          <h3 class="text-lg font-medium text-gray-900">Create New Assessment</h3>
          <button 
            onclick={resetForm}
            class="text-gray-400 hover:text-gray-600"
            aria-label="Close form"
          >
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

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
            <label for="assessment-type" class="block text-sm font-medium text-gray-700">Assessment Type</label>
            <select 
              id="assessment-type"
              bind:value={assessmentType}
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
            >
              <option value="quiz">Quiz</option>
              <option value="assignment">Project Assignment</option>
              <option value="practical">Practical Exercise</option>
            </select>
          </div>
          <div>
            <label for="due-date" class="block text-sm font-medium text-gray-700">Due Date</label>
            <input 
              type="datetime-local" 
              id="due-date"
              bind:value={dueDate}
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
            />
          </div>
        </div>

        <!-- Interactive Quiz Option -->
        {#if assessmentType === 'quiz'}
          <div class="mb-6">
            <div class="flex items-center">
              <input 
                type="checkbox" 
                id="interactive-quiz"
                bind:checked={createInteractiveQuiz}
                class="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
              />
              <label for="interactive-quiz" class="ml-2 block text-sm text-gray-900">
                Create Interactive Quiz 
                <span class="text-gray-500">(enables auto-grading, AI feedback, and learning recommendations)</span>
              </label>
            </div>
          </div>
        {/if}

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

        <!-- Generate Button -->
        <div class="flex justify-end space-x-3">
          <button 
            onclick={resetForm}
            class="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button 
            onclick={generateAssessment}
            disabled={isGenerating || selectedIndicators.size === 0 || !assignmentTitle || !selectedCourse || (targetingMode === 'SPECIFIC' && selectedStudents.size === 0)}
            class="rounded-md bg-purple-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {#if isGenerating}
              <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating...
            {:else}
              Generate Assessment with AI
            {/if}
          </button>
        </div>
      </div>
    </div>

    <!-- Generated Content Preview -->
    {#if generatedContent}
      <div class="mb-8 bg-white shadow sm:rounded-lg">
        <div class="px-4 py-5 sm:p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Generated Assessment Preview</h3>
          
          {#if isEditingContent}
            <!-- Editing Mode -->
            <div class="space-y-4">
              <div>
                <label for="content-editor" class="block text-sm font-medium text-gray-700 mb-2">Edit Content:</label>
                <textarea
                  id="content-editor"
                  bind:value={editableContent}
                  rows="20"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Edit your assessment content here..."
                ></textarea>
              </div>
              <div class="flex justify-end space-x-3">
                <button 
                  onclick={cancelEdit}
                  class="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button 
                  onclick={saveContentChanges}
                  class="rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
                >
                  Save Changes
                </button>
              </div>
            </div>
          {:else}
            <!-- Preview Mode -->
            <div class="prose prose-sm max-w-none bg-gray-50 p-4 rounded-lg">
              <pre class="whitespace-pre-wrap font-sans">{generatedContent}</pre>
            </div>
            <div class="mt-4 flex justify-end space-x-3">
              <button 
                onclick={editContent}
                class="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
              >
                Edit Content
              </button>
              <button 
                onclick={saveAssignment}
                disabled={isSaving}
                class="rounded-md bg-green-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {#if isSaving}
                  <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                {:else}
                  Save Assignment
                {/if}
              </button>
            </div>
          {/if}
          
          {#if generatedQuiz}
            <div class="mt-4 p-3 bg-blue-50 rounded-lg">
              <div class="flex items-center">
                <svg class="h-5 w-5 text-blue-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span class="text-sm font-medium text-blue-800">Interactive Quiz Created</span>
              </div>
              <p class="text-sm text-blue-700 mt-1">This assignment includes an interactive quiz that students can take online with automatic grading and AI feedback.</p>
            </div>
          {/if}
        </div>
      </div>
    {/if}
  {/if}

  <!-- Existing Assignments List -->
  <div class="bg-white shadow overflow-hidden sm:rounded-md">
    <div class="px-4 py-5 sm:p-6 border-b border-gray-200">
      <h3 class="text-lg font-medium text-gray-900">Your Assignments ({data.assignments.length})</h3>
    </div>
    
    {#if data.assignments.length === 0}
      <div class="text-center py-12">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 class="mt-2 text-sm font-semibold text-gray-900">No assignments yet</h3>
        <p class="mt-1 text-sm text-gray-500">Get started by creating your first AI-powered assessment.</p>
      </div>
    {:else}
      <ul role="list" class="divide-y divide-gray-200">
        {#each data.assignments as assignment}
          <li class="px-4 py-4 hover:bg-gray-50">
            <div class="flex items-center justify-between">
              <div class="min-w-0 flex-1">
                <div class="flex items-center space-x-3">
                  <h4 class="text-sm font-medium text-gray-900">{assignment.title}</h4>
                  {#if assignment.skill}
                    <span class="inline-flex items-center rounded-md bg-purple-50 px-2 py-1 text-xs font-medium text-purple-700 ring-1 ring-inset ring-purple-700/10">
                      {assignment.skill.code} - Level {assignment.skill.level}
                    </span>
                  {/if}
                  {#if assignment.isPublished}
                    <span class="inline-flex items-center rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                      Published
                    </span>
                  {:else}
                    <span class="inline-flex items-center rounded-full bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-700">
                      Draft
                    </span>
                  {/if}
                </div>
                <div class="mt-1 flex items-center space-x-4 text-sm text-gray-500">
                  {#if assignment.course}
                    <span>{assignment.course.code} - {assignment.course.title}</span>
                  {/if}
                  <span>•</span>
                  <span>{assignment._count.submissions} submissions</span>
                  {#if assignment.dueDate}
                    <span>•</span>
                    <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                  {/if}
                </div>
              </div>
              <div class="flex items-center space-x-2">
                <a 
                  href="/instructor/assignments/{assignment.id}"
                  class="text-gray-600 hover:text-gray-900 text-sm font-medium"
                >
                  View
                </a>
                {#if assignment._count.submissions > 0}
                  <a 
                    href="/instructor/grading?assignment={assignment.id}"
                    class="text-yellow-600 hover:text-yellow-900 text-sm font-medium"
                  >
                    Grade
                  </a>
                {/if}
                <a 
                  href="/instructor/assignments/{assignment.id}/edit"
                  class="text-purple-600 hover:text-purple-900 text-sm font-medium"
                >
                  Edit
                </a>
                <button 
                  onclick={() => confirmDeleteAssignment(assignment)}
                  class="text-red-600 hover:text-red-900 text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          </li>
        {/each}
      </ul>
    {/if}
  </div>

  <!-- Delete Confirmation Modal -->
  {#if showDeleteModal && assignmentToDelete}
    <div 
      class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity z-50" 
      role="dialog"
      aria-modal="true"
      tabindex="-1"
      onclick={cancelDelete}
      onkeydown={(e) => e.key === 'Escape' && cancelDelete()}
    ></div>
    <div class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
        <div class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
          <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                <svg class="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              </div>
              <div class="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
                <h3 class="text-base font-semibold leading-6 text-gray-900" id="modal-title">
                  Delete Assignment
                </h3>
                <div class="mt-2">
                  <p class="text-sm text-gray-500">
                    Are you sure you want to delete the assignment "<strong>{assignmentToDelete.title}</strong>"? This action cannot be undone and will permanently delete all submissions and related data.
                  </p>
                  <div class="mt-4">
                    <label for="delete-confirmation" class="block text-sm font-medium text-gray-700">
                      Type the assignment title to confirm:
                    </label>
                    <input 
                      id="delete-confirmation"
                      type="text" 
                      bind:value={deleteConfirmationText}
                      placeholder={assignmentToDelete.title}
                      class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
            <button 
              onclick={deleteAssignment}
              disabled={isDeleting || deleteConfirmationText !== assignmentToDelete.title}
              class="inline-flex w-full justify-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 sm:ml-3 sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {#if isDeleting}
                <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Deleting...
              {:else}
                Delete Assignment
              {/if}
            </button>
            <button 
              onclick={cancelDelete}
              disabled={isDeleting}
              class="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  {/if}
</div>