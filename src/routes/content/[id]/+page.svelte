<script>
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  
  export let data;
  
  let currentSlide = 0;
  let slides = [];
  let readingProgress = 0;
  
  // Process content based on type
  onMount(() => {
    if (data.content.type === 'SLIDES') {
      processSlideContent();
    } else if (data.content.type === 'READING') {
      setupReadingTracking();
    }
  });
  
  function processSlideContent() {
    if (data.content.jsonContent?.sections) {
      slides = data.content.jsonContent.sections.filter(section => 
        section.content && section.content.trim() !== ''
      );
    }
  }
  
  function setupReadingTracking() {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      readingProgress = Math.min(100, (scrollTop / docHeight) * 100);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }
  
  function nextSlide() {
    if (currentSlide < slides.length - 1) {
      currentSlide++;
    }
  }
  
  function prevSlide() {
    if (currentSlide > 0) {
      currentSlide--;
    }
  }
  
  function goToSlide(index) {
    currentSlide = index;
  }
  
  // Format content sections for display
  function formatContent(content) {
    if (!content) return '';
    
    // Convert markdown-style formatting to HTML
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br>');
  }
</script>

<svelte:head>
  <title>{data.content.title} - {data.course.code}</title>
</svelte:head>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <div class="bg-white border-b border-gray-200 px-6 py-4">
    <div class="max-w-6xl mx-auto">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">{data.content.title}</h1>
          <p class="text-sm text-gray-600">
            {data.course.code} - {data.course.title} • by {data.course.instructor}
          </p>
          {#if data.content.description}
            <p class="text-gray-700 mt-2">{data.content.description}</p>
          {/if}
        </div>
        
        <div class="flex items-center space-x-4">
          <span class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            {data.content.type.replace('_', ' ').toLowerCase()}
          </span>
          {#if data.content.type === 'READING'}
            <div class="flex items-center space-x-2">
              <span class="text-sm text-gray-600">Progress:</span>
              <div class="w-20 h-2 bg-gray-200 rounded-full">
                <div class="h-2 bg-blue-600 rounded-full transition-all duration-300" 
                     style="width: {readingProgress}%"></div>
              </div>
              <span class="text-sm text-gray-600">{Math.round(readingProgress)}%</span>
            </div>
          {/if}
        </div>
      </div>
    </div>
  </div>

  <!-- Content Area -->
  <div class="max-w-6xl mx-auto px-6 py-8">
    {#if data.content.type === 'SLIDES'}
      <!-- Slide Presentation Mode -->
      <div class="bg-white rounded-lg shadow-lg overflow-hidden">
        <div class="relative">
          <!-- Slide Content -->
          <div class="min-h-96 p-12 flex flex-col justify-center">
            {#if slides[currentSlide]}
              <div class="slide-content">
                <h2 class="text-3xl font-bold text-gray-900 mb-6">
                  {slides[currentSlide].title}
                </h2>
                <div class="prose prose-lg max-w-none">
                  {@html formatContent(slides[currentSlide].content)}
                </div>
              </div>
            {/if}
          </div>
          
          <!-- Slide Navigation -->
          <div class="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center space-x-4">
            <button 
              on:click={prevSlide}
              disabled={currentSlide === 0}
              class="px-4 py-2 bg-gray-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
            >
              Previous
            </button>
            
            <div class="flex space-x-2">
              {#each slides as _, index}
                <button
                  on:click={() => goToSlide(index)}
                  class="w-3 h-3 rounded-full transition-colors {currentSlide === index ? 'bg-blue-600' : 'bg-gray-300'}"
                ></button>
              {/each}
            </div>
            
            <button 
              on:click={nextSlide}
              disabled={currentSlide === slides.length - 1}
              class="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
            >
              Next
            </button>
          </div>
          
          <!-- Slide Counter -->
          <div class="absolute top-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded-lg text-sm">
            {currentSlide + 1} / {slides.length}
          </div>
        </div>
      </div>
      
    {:else if data.content.type === 'LESSON' || data.content.type === 'READING'}
      <!-- Article/Reading Mode -->
      <div class="bg-white rounded-lg shadow-lg overflow-hidden">
        <div class="p-8">
          {#if data.content.jsonContent?.sections}
            {#each data.content.jsonContent.sections as section}
              <div class="mb-8">
                {#if section.level === 1}
                  <h1 class="text-4xl font-bold text-gray-900 mb-4">{section.title}</h1>
                {:else if section.level === 2}
                  <h2 class="text-3xl font-semibold text-gray-900 mb-4 mt-8">{section.title}</h2>
                {:else if section.level === 3}
                  <h3 class="text-2xl font-semibold text-gray-900 mb-3 mt-6">{section.title}</h3>
                {:else}
                  <h4 class="text-xl font-semibold text-gray-900 mb-3 mt-4">{section.title}</h4>
                {/if}
                
                {#if section.content}
                  <div class="prose prose-lg max-w-none">
                    {@html formatContent(section.content)}
                  </div>
                {/if}
              </div>
            {/each}
          {:else}
            <!-- Fallback to markdown content -->
            <div class="prose prose-lg max-w-none">
              {@html formatContent(data.content.markdownContent)}
            </div>
          {/if}
        </div>
      </div>
      
    {:else if data.content.type === 'VIDEO'}
      <!-- Video Lesson Mode -->
      <div class="bg-white rounded-lg shadow-lg overflow-hidden">
        <div class="p-8">
          <div class="mb-6">
            <div class="bg-gray-100 rounded-lg p-8 text-center">
              <div class="text-6xl text-gray-400 mb-4">📹</div>
              <p class="text-gray-600">Video content would be embedded here</p>
              <p class="text-sm text-gray-500 mt-2">Integration with video platforms like YouTube, Vimeo, etc.</p>
            </div>
          </div>
          
          <!-- Video companion content -->
          {#if data.content.jsonContent?.sections}
            <div class="space-y-6">
              {#each data.content.jsonContent.sections as section}
                <div class="border-l-4 border-blue-500 pl-4">
                  <h3 class="text-lg font-semibold text-gray-900 mb-2">{section.title}</h3>
                  {#if section.content}
                    <div class="prose max-w-none">
                      {@html formatContent(section.content)}
                    </div>
                  {/if}
                </div>
              {/each}
            </div>
          {/if}
        </div>
      </div>
      
    {:else if data.content.type === 'ASSIGNMENT_INSTRUCTIONS'}
      <!-- Assignment Instructions Mode -->
      <div class="bg-white rounded-lg shadow-lg overflow-hidden">
        <div class="bg-amber-50 border-b border-amber-200 px-6 py-4">
          <div class="flex items-center">
            <div class="text-amber-600 text-2xl mr-3">📋</div>
            <div>
              <h2 class="text-lg font-semibold text-amber-900">Assignment Instructions</h2>
              <p class="text-amber-700 text-sm">Follow these instructions carefully</p>
            </div>
          </div>
        </div>
        
        <div class="p-8">
          {#if data.content.jsonContent?.sections}
            {#each data.content.jsonContent.sections as section}
              <div class="mb-6">
                {#if section.level === 1}
                  <h1 class="text-3xl font-bold text-gray-900 mb-4">{section.title}</h1>
                {:else if section.level === 2}
                  <h2 class="text-2xl font-semibold text-gray-900 mb-3 mt-6">{section.title}</h2>
                {:else}
                  <h3 class="text-xl font-semibold text-gray-900 mb-2 mt-4">{section.title}</h3>
                {/if}
                
                {#if section.content}
                  <div class="prose max-w-none">
                    {@html formatContent(section.content)}
                  </div>
                {/if}
              </div>
            {/each}
          {/if}
        </div>
      </div>
      
    {:else}
      <!-- Default/Supplementary Content Mode -->
      <div class="bg-white rounded-lg shadow-lg overflow-hidden">
        <div class="p-8">
          {#if data.content.jsonContent?.sections}
            {#each data.content.jsonContent.sections as section}
              <div class="mb-6">
                {#if section.level === 1}
                  <h1 class="text-3xl font-bold text-gray-900 mb-4">{section.title}</h1>
                {:else if section.level === 2}
                  <h2 class="text-2xl font-semibold text-gray-900 mb-3 mt-6">{section.title}</h2>
                {:else}
                  <h3 class="text-xl font-semibold text-gray-900 mb-2 mt-4">{section.title}</h3>
                {/if}
                
                {#if section.content}
                  <div class="prose max-w-none">
                    {@html formatContent(section.content)}
                  </div>
                {/if}
              </div>
            {/each}
          {:else}
            <!-- Fallback to markdown content -->
            <div class="prose max-w-none">
              {@html formatContent(data.content.markdownContent)}
            </div>
          {/if}
        </div>
      </div>
    {/if}
  </div>

  <!-- Footer -->
  <div class="bg-white border-t border-gray-200 px-6 py-4 mt-8">
    <div class="max-w-6xl mx-auto flex items-center justify-between text-sm text-gray-600">
      <div>
        Created by {data.content.createdBy} • {new Date(data.content.createdAt).toLocaleDateString()}
      </div>
      
      <div class="flex items-center space-x-4">
        {#if data.userRole !== 'STUDENT'}
          <a 
            href="/instructor/courses?courseId={data.course.id}&tab=content"
            class="text-blue-600 hover:text-blue-800 transition-colors"
          >
            ← Back to Course Management
          </a>
        {:else}
          <a 
            href="/student"
            class="text-blue-600 hover:text-blue-800 transition-colors"
          >
            ← Back to Dashboard
          </a>
        {/if}
      </div>
    </div>
  </div>
</div>

<style>
  .prose {
    line-height: 1.7;
  }
  
  .prose code {
    background-color: #f3f4f6;
    padding: 0.125rem 0.25rem;
    border-radius: 0.25rem;
    font-size: 0.875em;
  }
  
  .slide-content {
    animation: fadeIn 0.3s ease-in-out;
  }
  
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  /* Custom scrollbar for better reading experience */
  :global(html) {
    scroll-behavior: smooth;
  }
  
  ::-webkit-scrollbar {
    width: 8px;
  }
  
  ::-webkit-scrollbar-track {
    background: #f1f1f1;
  }
  
  ::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 4px;
  }
  
  ::-webkit-scrollbar-thumb:hover {
    background: #a1a1a1;
  }
</style>