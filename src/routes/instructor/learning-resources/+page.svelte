<script lang="ts">
  import type { PageData } from './$types';
  import LearningResources from '$lib/components/LearningResources.svelte';
  
  let { data }: { data: PageData } = $props();
</script>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <div class="bg-white shadow-sm border-b">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="py-6">
        <nav class="flex items-center space-x-2 text-sm text-gray-600 mb-4">
          <a href="/instructor" class="hover:text-blue-600">Dashboard</a>
          <span>/</span>
          <span class="text-gray-900">Learning Resources</span>
        </nav>

        <div>
          <h1 class="text-2xl font-bold text-gray-900">Learning Resources</h1>
          <p class="text-sm text-gray-600 mt-1">
            Browse and share learning materials with your students
          </p>
        </div>
      </div>
    </div>
  </div>

  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <LearningResources 
      resources={data.learningResources} 
      title="Instructor Learning Resources"
      showFilters={true}
      userRole="INSTRUCTOR"
    />
  </div>
</div>