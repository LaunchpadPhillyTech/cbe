<script lang="ts">
  import { page } from '$app/stores';
  
  const error = $derived($page.url.searchParams.get('error'));
  
  function getErrorMessage(error: string | null) {
    switch (error) {
      case 'Configuration':
        return 'There is a problem with the server configuration.';
      case 'AccessDenied':
        return 'Access denied. You do not have permission to access this application.';
      case 'Verification':
        return 'The sign in link is no longer valid. It may have been used already or it may have expired.';
      default:
        return 'An unexpected error occurred during authentication.';
    }
  }
</script>

<div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
  <div class="max-w-md w-full space-y-8">
    <div>
      <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
        Authentication Error
      </h2>
    </div>
    
    <div class="mt-8 space-y-6">
      <div class="rounded-md bg-red-50 p-4">
        <div class="flex">
          <div class="flex-shrink-0">
            <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clip-rule="evenodd" />
            </svg>
          </div>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-red-800">
              {getErrorMessage(error)}
            </h3>
          </div>
        </div>
      </div>
      
      <div class="text-center">
        <a href="/auth/signin" class="text-blue-600 hover:text-blue-500">
          Try signing in again
        </a>
      </div>
    </div>
  </div>
</div>