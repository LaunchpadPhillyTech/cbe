<script lang="ts">
  import type { PageData } from './$types';
  import { enhance } from '$app/forms';
  import Modal from '$lib/components/Modal.svelte';
  
  let { data }: { data: PageData } = $props();

  // Form states
  let isSubmitting = $state(false);
  let submissionContent = $state(data.submission.content || '');
  let showSubmitModal = $state(false);
  let uploadProgress = $state(0);
  let isDragOver = $state(false);
  let fileInput: HTMLInputElement;

  // Track changes
  let hasUnsavedChanges = $state(false);
  let lastSavedContent = $state(data.submission.content || '');

  $effect(() => {
    hasUnsavedChanges = submissionContent !== lastSavedContent;
  });

  function formatDate(date: string | Date) {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function getDueStatus(dueDate: string | Date) {
    const due = new Date(dueDate);
    const now = new Date();
    const diffHours = (due.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    if (diffHours < 0) return { text: 'Overdue', color: 'text-red-600', bgColor: 'bg-red-100' };
    if (diffHours < 1) return { text: 'Due very soon!', color: 'text-red-600', bgColor: 'bg-red-100' };
    if (diffHours < 24) return { text: 'Due today', color: 'text-orange-600', bgColor: 'bg-orange-100' };
    if (diffHours < 48) return { text: 'Due tomorrow', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    return { text: `Due ${formatDate(dueDate)}`, color: 'text-green-600', bgColor: 'bg-green-100' };
  }

  function getSubmissionStatusBadge(status: string) {
    switch (status) {
      case 'DRAFT':
        return { text: 'Draft', color: 'bg-gray-100 text-gray-800' };
      case 'SUBMITTED':
        return { text: 'Submitted', color: 'bg-blue-100 text-blue-800' };
      case 'GRADED':
        return { text: 'Graded', color: 'bg-green-100 text-green-800' };
      case 'RETURNED':
        return { text: 'Returned', color: 'bg-purple-100 text-purple-800' };
      default:
        return { text: 'Not Started', color: 'bg-red-100 text-red-800' };
    }
  }

  function handleSubmit() {
    isSubmitting = true;
    return async ({ result, update }: { result: any, update: () => Promise<void> }) => {
      isSubmitting = false;
      if (result.type === 'success') {
        await update();
        lastSavedContent = submissionContent;
        hasUnsavedChanges = false;
        if (result.data?.submission?.status === 'SUBMITTED') {
          showSubmitModal = false;
        }
      }
    };
  }

  function handleFileUpload() {
    return async ({ result, update }: { result: any, update: () => Promise<void> }) => {
      uploadProgress = 0;
      if (result.type === 'success') {
        await update();
      }
    };
  }

  function handleFileSelect(event: Event) {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (file) {
      // Simulate upload progress
      uploadProgress = 0;
      const interval = setInterval(() => {
        uploadProgress += 10;
        if (uploadProgress >= 100) {
          clearInterval(interval);
        }
      }, 100);
    }
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    isDragOver = false;
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0 && fileInput) {
      // Transfer the dropped files to the file input
      fileInput.files = files;
      handleFileSelect({ target: fileInput } as any);
    }
  }

  function handleDragOver(event: DragEvent) {
    event.preventDefault();
    isDragOver = true;
  }

  function handleDragLeave(event: DragEvent) {
    event.preventDefault();
    isDragOver = false;
  }

  function getFileIcon(fileName: string) {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf': return '📄';
      case 'doc':
      case 'docx': return '📝';
      case 'txt': return '📋';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif': return '🖼️';
      default: return '📎';
    }
  }

  // Auto-save functionality
  let autoSaveTimeout: number;
  $effect(() => {
    if (hasUnsavedChanges && submissionContent.length > 0) {
      clearTimeout(autoSaveTimeout);
      autoSaveTimeout = setTimeout(() => {
        // Auto-save as draft
        const form = document.getElementById('submission-form') as HTMLFormElement;
        if (form) {
          const formData = new FormData(form);
          formData.set('action', 'save');
          fetch(form.action, {
            method: 'POST',
            body: formData
          }).then(() => {
            lastSavedContent = submissionContent;
            hasUnsavedChanges = false;
          });
        }
      }, 3000); // Auto-save after 3 seconds of inactivity
    }
  });

  // Derived values for template
  let submissionBadge = $derived(getSubmissionStatusBadge(data.submission.status));
  let dueDateStatus = $derived(data.assignment.dueDate ? getDueStatus(data.assignment.dueDate) : null);
</script>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <div class="bg-white shadow-sm border-b">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="py-6">
        <nav class="flex items-center space-x-2 text-sm text-gray-600 mb-4">
          <a href="/student" class="hover:text-blue-600">Dashboard</a>
          <span>/</span>
          <a href="/student/assignments" class="hover:text-blue-600">Assignments</a>
          <span>/</span>
          <span class="text-gray-900">{data.assignment.title}</span>
        </nav>

        <div class="flex items-start justify-between">
          <div class="flex-1">
            <h1 class="text-2xl font-bold text-gray-900">{data.assignment.title}</h1>
            <p class="text-lg text-gray-600 font-medium mt-1">
              {data.assignment.course.code} - {data.assignment.course.title}
            </p>
            {#if data.assignment.description}
              <p class="text-sm text-gray-700 mt-3">{data.assignment.description}</p>
            {/if}
          </div>
          
          <div class="ml-6 text-right">
            <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium {submissionBadge.color} mb-2">
              {submissionBadge.text}
            </span>
            
            {#if data.assignment.dueDate && dueDateStatus}
              <div class="text-sm {dueDateStatus.color} font-medium">
                {dueDateStatus.text}
              </div>
            {/if}
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Main Content -->
      <div class="lg:col-span-2 space-y-6">
        <!-- Assignment Instructions -->
        <div class="bg-white rounded-lg shadow-sm border p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Assignment Instructions</h2>
          {#if data.assignment.instructions}
            <div class="prose prose-gray max-w-none">
              {data.assignment.instructions}
            </div>
          {:else}
            <p class="text-gray-600">No specific instructions provided. Please complete the assignment as described above.</p>
          {/if}
        </div>

        <!-- Submission Form -->
        <div class="bg-white rounded-lg shadow-sm border p-6">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold text-gray-900">Your Submission</h2>
            <div class="flex items-center space-x-2 text-sm text-gray-600">
              {#if hasUnsavedChanges}
                <div class="flex items-center space-x-1 text-orange-600">
                  <div class="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                  <span>Unsaved changes</span>
                </div>
              {:else if lastSavedContent}
                <div class="flex items-center space-x-1 text-green-600">
                  <div class="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Saved</span>
                </div>
              {/if}
            </div>
          </div>

          <form 
            id="submission-form"
            method="POST" 
            action="?/saveSubmission" 
            use:enhance={handleSubmit}
          >
            <div class="mb-6">
              <label for="content" class="block text-sm font-medium text-gray-700 mb-2">
                Your Answer
              </label>
              <textarea
                id="content"
                name="content"
                rows="12"
                bind:value={submissionContent}
                class="w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your response here..."
                disabled={data.submission.status === 'SUBMITTED'}
              ></textarea>
            </div>

            <!-- File Upload Section -->
            <div class="mb-6">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Attachments
              </label>
              
              <!-- Uploaded Files -->
              {#if data.submission.fileUrls.length > 0}
                <div class="mb-4">
                  <h4 class="text-sm font-medium text-gray-600 mb-2">Uploaded Files:</h4>
                  <div class="space-y-2">
                    {#each data.submission.fileUrls as fileUrl}
                      {@const fileName = fileUrl.split('/').pop() || 'Unknown file'}
                      <div class="flex items-center justify-between p-2 bg-gray-50 rounded border">
                        <div class="flex items-center space-x-2">
                          <span class="text-lg">{getFileIcon(fileName)}</span>
                          <span class="text-sm text-gray-700">{fileName}</span>
                        </div>
                        {#if data.submission.status === 'DRAFT'}
                          <form method="POST" action="?/removeFile" use:enhance class="inline">
                            <input type="hidden" name="fileUrl" value={fileUrl} />
                            <button
                              type="submit"
                              class="text-red-600 hover:text-red-800 text-sm"
                            >
                              Remove
                            </button>
                          </form>
                        {/if}
                      </div>
                    {/each}
                  </div>
                </div>
              {/if}

              <!-- File Upload -->
              {#if data.submission.status === 'DRAFT'}
                <div 
                  class="border-2 border-dashed {isDragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300'} rounded-lg p-6 text-center transition-colors"
                  ondrop={handleDrop}
                  ondragover={handleDragOver}
                  ondragleave={handleDragLeave}
                >
                  <form method="POST" action="?/uploadFile" enctype="multipart/form-data" use:enhance={handleFileUpload}>
                    <div class="space-y-2">
                      <div class="text-gray-500">
                        <svg class="mx-auto h-12 w-12" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                          <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                      </div>
                      <div>
                        <p class="text-sm text-gray-600">
                          <button type="button" class="text-blue-600 hover:text-blue-500" onclick={() => fileInput.click()}>
                            Upload a file
                          </button>
                          or drag and drop
                        </p>
                        <p class="text-xs text-gray-500">PDF, DOC, TXT, images up to 10MB</p>
                      </div>
                    </div>
                    
                    <input
                      bind:this={fileInput}
                      type="file"
                      name="file"
                      class="sr-only"
                      accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif"
                      onchange={handleFileSelect}
                    />
                  </form>
                  
                  {#if uploadProgress > 0 && uploadProgress < 100}
                    <div class="mt-4">
                      <div class="bg-gray-200 rounded-full h-2">
                        <div class="bg-blue-600 h-2 rounded-full transition-all duration-300" style="width: {uploadProgress}%"></div>
                      </div>
                      <p class="text-xs text-gray-500 mt-1">Uploading... {uploadProgress}%</p>
                    </div>
                  {/if}
                </div>
              {/if}
            </div>

            <!-- Action Buttons -->
            {#if data.submission.status === 'DRAFT'}
              <div class="flex items-center justify-between pt-4 border-t">
                <button
                  type="submit"
                  name="action"
                  value="save"
                  disabled={isSubmitting}
                  class="px-4 py-2 border border-gray-300 text-gray-700 bg-white rounded-md hover:bg-gray-50 disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Save Draft'}
                </button>
                
                <button
                  type="button"
                  onclick={() => showSubmitModal = true}
                  disabled={!submissionContent.trim() || isSubmitting}
                  class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Submit Assignment
                </button>
              </div>
            {:else}
              <div class="pt-4 border-t">
                <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div class="flex">
                    <svg class="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
                    </svg>
                    <div class="ml-3">
                      <p class="text-sm text-blue-800">
                        This assignment has been submitted and cannot be modified.
                        {#if data.submission.submittedAt}
                          <br />Submitted on {formatDate(data.submission.submittedAt)}
                        {/if}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            {/if}
          </form>
        </div>

        <!-- Feedback Section (if graded) -->
        {#if data.submission.status === 'GRADED' && (data.submission.feedback || data.submission.score !== null)}
          <div class="bg-white rounded-lg shadow-sm border p-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">Feedback & Grade</h2>
            
            {#if data.submission.score !== null && data.submission.maxScore !== null}
              <div class="mb-4 p-4 bg-green-50 rounded-lg">
                <div class="flex items-center justify-between">
                  <span class="text-lg font-semibold text-green-800">Score:</span>
                  <span class="text-2xl font-bold text-green-600">
                    {data.submission.score}/{data.submission.maxScore} 
                    ({Math.round((data.submission.score/data.submission.maxScore)*100)}%)
                  </span>
                </div>
              </div>
            {/if}
            
            {#if data.submission.feedback}
              <div>
                <h3 class="text-sm font-medium text-gray-700 mb-2">Instructor Feedback:</h3>
                <div class="p-4 bg-gray-50 rounded-lg">
                  <p class="text-gray-800">{data.submission.feedback}</p>
                </div>
              </div>
            {/if}
            
            {#if data.submission.gradedAt}
              <p class="text-xs text-gray-500 mt-4">
                Graded on {formatDate(data.submission.gradedAt)}
              </p>
            {/if}
          </div>
        {/if}
      </div>

      <!-- Sidebar -->
      <div class="space-y-6">
        <!-- Assignment Details -->
        <div class="bg-white rounded-lg shadow-sm border p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Assignment Details</h3>
          
          <div class="space-y-3 text-sm">
            {#if data.assignment.dueDate}
              <div class="flex items-center justify-between">
                <span class="text-gray-600">Due Date:</span>
                <span class="font-medium">{formatDate(data.assignment.dueDate)}</span>
              </div>
            {/if}
            
            <div class="flex items-center justify-between">
              <span class="text-gray-600">Status:</span>
              <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium {submissionBadge.color}">
                {submissionBadge.text}
              </span>
            </div>
            
            {#if data.submission.submittedAt}
              <div class="flex items-center justify-between">
                <span class="text-gray-600">Submitted:</span>
                <span class="font-medium">{formatDate(data.submission.submittedAt)}</span>
              </div>
            {/if}
            
            {#if data.assignment.competency}
              <div class="pt-3 border-t">
                <span class="text-gray-600">Competency:</span>
                <div class="mt-1">
                  <p class="font-medium text-gray-900">{data.assignment.competency.code}</p>
                  <p class="text-xs text-gray-600">{data.assignment.competency.title}</p>
                </div>
              </div>
            {/if}
            
            {#if data.assignment.skill}
              <div>
                <span class="text-gray-600">Skill:</span>
                <div class="mt-1">
                  <p class="font-medium text-gray-900">{data.assignment.skill.code}</p>
                  <p class="text-xs text-gray-600">{data.assignment.skill.title}</p>
                </div>
              </div>
            {/if}
          </div>
        </div>

        <!-- Instructor Info -->
        <div class="bg-white rounded-lg shadow-sm border p-6">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Instructor</h3>
          
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              <svg class="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" />
              </svg>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-900">
                {data.assignment.course.instructor.name || 'Instructor'}
              </p>
              <p class="text-xs text-gray-500">{data.assignment.course.instructor.email}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Submit Confirmation Modal -->
<Modal show={showSubmitModal} title="Submit Assignment" onclose={() => showSubmitModal = false}>
  <div class="space-y-4">
    <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
      <div class="flex">
        <svg class="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
        </svg>
        <div class="ml-3">
          <h3 class="text-sm font-medium text-yellow-800">
            Confirm Submission
          </h3>
          <p class="text-sm text-yellow-700 mt-1">
            Once you submit this assignment, you will not be able to make any further changes. 
            Please review your work carefully before proceeding.
          </p>
        </div>
      </div>
    </div>

    <div class="bg-gray-50 rounded-lg p-4">
      <h4 class="text-sm font-medium text-gray-700 mb-2">Submission Summary:</h4>
      <ul class="text-sm text-gray-600 space-y-1">
        <li>• Content: {submissionContent.length > 0 ? `${submissionContent.length} characters` : 'No content'}</li>
        <li>• Files: {data.submission.fileUrls.length} attachment{data.submission.fileUrls.length !== 1 ? 's' : ''}</li>
        {#if data.assignment.dueDate && dueDateStatus}
          <li>• Due date: <span class="{dueDateStatus.color}">{dueDateStatus.text}</span></li>
        {/if}
      </ul>
    </div>

    <form method="POST" action="?/saveSubmission" use:enhance={handleSubmit}>
      <input type="hidden" name="content" value={submissionContent} />
      <input type="hidden" name="action" value="submit" />
      
      <div class="flex space-x-3 pt-4">
        <button
          type="button"
          onclick={() => showSubmitModal = false}
          class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 bg-white rounded-md hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Assignment'}
        </button>
      </div>
    </form>
  </div>
</Modal>