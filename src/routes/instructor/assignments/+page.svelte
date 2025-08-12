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
  
  async function generateAssessment() {
    if (selectedIndicators.size === 0 || !assignmentTitle || !selectedCourse) {
      alert('Please fill in all required fields and select at least one indicator.');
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
          dueDate: dueDate || null
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to generate assessment');
      }
      
      const result = await response.json();
      generatedContent = result.assessmentContent;
      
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
            disabled={isGenerating || selectedIndicators.size === 0 || !assignmentTitle || !selectedCourse}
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
          <div class="prose prose-sm max-w-none bg-gray-50 p-4 rounded-lg">
            <pre class="whitespace-pre-wrap font-sans">{generatedContent}</pre>
          </div>
          <div class="mt-4 flex justify-end space-x-3">
            <button class="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50">
              Edit Content
            </button>
            <button class="rounded-md bg-green-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-500">
              Save Assignment
            </button>
          </div>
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
                <button class="text-purple-600 hover:text-purple-900 text-sm font-medium">
                  Edit
                </button>
                <button class="text-gray-600 hover:text-gray-900 text-sm font-medium">
                  View
                </button>
              </div>
            </div>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</div>