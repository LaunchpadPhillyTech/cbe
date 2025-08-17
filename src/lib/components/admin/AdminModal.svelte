<script lang="ts">
  import { createEventDispatcher, onMount } from 'svelte';
  
  let { 
    isOpen = false, 
    title = '', 
    size = 'md',
    onClose,
    children
  }: { 
    isOpen: boolean; 
    title: string; 
    size?: 'sm' | 'md' | 'lg' | 'xl';
    onClose?: () => void;
    children?: any;
  } = $props();

  const dispatch = createEventDispatcher();
  
  let dialog: HTMLDialogElement;
  
  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl'
  };

  function handleClose() {
    if (onClose) {
      onClose();
    } else {
      dispatch('close');
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && isOpen) {
      handleClose();
    }
  }

  function handleBackdropClick(event: MouseEvent) {
    if (event.target === dialog) {
      handleClose();
    }
  }

  $effect(() => {
    if (isOpen && dialog) {
      dialog.showModal();
    } else if (dialog) {
      dialog.close();
    }
  });
</script>

<svelte:window on:keydown={handleKeydown} />

{#if isOpen}
  <!-- Modal backdrop -->
  <dialog
    bind:this={dialog}
    class="fixed inset-0 z-50 overflow-y-auto"
    on:click={handleBackdropClick}
  >
    <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
      <div class="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:p-6 {sizeClasses[size]}">
        <!-- Header -->
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-medium leading-6 text-gray-900">
            {title}
          </h3>
          <button
            type="button"
            class="rounded-md bg-white text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            on:click={handleClose}
          >
            <span class="sr-only">Close</span>
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Content -->
        <div class="mt-2">
          {#if children}
            {@render children()}
          {/if}
        </div>
      </div>
    </div>
  </dialog>
{/if}

<style>
  dialog {
    background: rgba(0, 0, 0, 0.5);
    border: none;
    padding: 0;
  }
  
  dialog::backdrop {
    background: rgba(0, 0, 0, 0.5);
  }
</style>