<script lang="ts">
  import type { PageData } from './$types';
  import LearningResources from '$lib/components/LearningResources.svelte';
  
  let { data }: { data: PageData } = $props();
  
  const session = $derived(data.session);
  const user = $derived(session?.user);
</script>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <div class="bg-white shadow-sm border-b">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="py-6">
        <nav class="flex items-center space-x-2 text-sm text-gray-600 mb-4">
          <a href="/" class="hover:text-blue-600">Home</a>
          <span>/</span>
          <span class="text-gray-900">Learning Resources</span>
        </nav>

        <div>
          <h1 class="text-2xl font-bold text-gray-900">Learning Resources</h1>
          <p class="text-sm text-gray-600 mt-1">
            Discover curated learning materials to enhance your skills and knowledge
          </p>
        </div>
      </div>
    </div>
  </div>

  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <LearningResources 
      resources={data.learningResources} 
      title="All Learning Resources"
      showFilters={true}
      userRole={user?.role}
    />
  </div>
</div>