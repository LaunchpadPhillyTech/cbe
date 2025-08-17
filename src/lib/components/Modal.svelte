<script lang="ts">
  interface Props {
    show?: boolean;
    isOpen?: boolean;
    title?: string;
    size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl';
    closable?: boolean;
    showCloseButton?: boolean;
    onclose?: () => void;
    onClose?: () => void;
  }

  let { 
    show = false,
    isOpen = false, 
    title, 
    size = 'lg', 
    closable = true,
    showCloseButton = true,
    onclose,
    onClose,
    children 
  }: Props & { children: any } = $props();

  // Support both prop naming conventions
  let isModalOpen = $derived(show || isOpen);
  let closeHandler = $derived(onclose || onClose);
  let showClose = $derived(closable && showCloseButton);

  // Handle escape key and backdrop clicks
  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && closable) {
      closeModal();
    }
  }

  function handleBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget && closable) {
      closeModal();
    }
  }

  function closeModal() {
    closeHandler?.();
  }

  // Size classes mapping
  const sizeClasses = {
    sm: 'sm:max-w-sm',
    md: 'sm:max-w-md', 
    lg: 'sm:max-w-lg',
    xl: 'sm:max-w-xl',
    '2xl': 'sm:max-w-2xl',
    '4xl': 'sm:max-w-4xl'
  };

  $effect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeydown);
    } else {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeydown);
    }

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeydown);
    };
  });
</script>

{#if isModalOpen}
  <!-- Modal overlay and content with ultra-high z-index -->
  <div 
    class="modal-overlay"
    aria-labelledby="modal-title" 
    role="dialog" 
    aria-modal="true"
  >
    <div 
      class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0"
    >
      <!-- Background overlay -->
      <div 
        class="modal-backdrop"
        onclick={handleBackdropClick}
        aria-hidden="true"
      ></div>
      
      <!-- Center modal -->
      <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
      
      <!-- Modal panel -->
      <div 
        class="modal-panel {sizeClasses[size]}"
      >
        {#if title}
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-lg leading-6 font-medium text-gray-900" id="modal-title">
              {title}
            </h3>
            {#if showClose}
              <button
                onclick={closeModal}
                class="text-gray-400 hover:text-gray-600 focus:outline-none focus:text-gray-600"
                aria-label="Close modal"
              >
                <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            {/if}
          </div>
        {/if}
        
        <!-- Modal content -->
        <div class="modal-content">
          {@render children()}
        </div>
      </div>
    </div>
  </div>
{/if}

<style>
  .modal-overlay {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    z-index: 99999 !important;
    overflow-y: auto !important;
    background: transparent !important;
  }
  
  .modal-backdrop {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    background-color: rgba(107, 114, 128, 0.75) !important;
    transition: opacity 0.15s ease-in-out !important;
  }
  
  .modal-panel {
    display: inline-block !important;
    align-items: flex-end !important;
    background-color: white !important;
    border-radius: 0.5rem !important;
    padding: 1rem 1rem 1rem 1rem !important;
    text-align: left !important;
    overflow: hidden !important;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25) !important;
    transform: translateY(0) !important;
    transition: all 0.15s ease-in-out !important;
    margin: 2rem auto !important;
    width: 100% !important;
    position: relative !important;
    z-index: 100000 !important;
  }
  
  @media (min-width: 640px) {
    .modal-panel {
      align-items: center !important;
      padding: 1.5rem !important;
    }
  }
  
  /* Prevent body scroll when modal is open */
  :global(body.modal-open) {
    overflow: hidden !important;
  }
</style>