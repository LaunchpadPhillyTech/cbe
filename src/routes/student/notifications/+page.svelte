<script lang="ts">
  import type { PageData } from './$types';
  import { enhance } from '$app/forms';
  import { goto } from '$app/navigation';
  
  let { data }: { data: PageData } = $props();

  let selectedStatus = $state(data.filters.status || 'all');
  let selectedType = $state(data.filters.type || 'all');

  function updateFilters() {
    const params = new URLSearchParams();
    if (selectedStatus !== 'all') params.set('status', selectedStatus);
    if (selectedType !== 'all') params.set('type', selectedType);
    goto(`?${params.toString()}`, { replaceState: true });
  }

  function formatDate(date: string | Date) {
    const now = new Date();
    const notificationDate = new Date(date);
    const diffMs = now.getTime() - notificationDate.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    
    return notificationDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: notificationDate.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  }

  function getNotificationIcon(type: string) {
    switch (type.toLowerCase()) {
      case 'assignment':
        return { icon: '📝', color: 'text-blue-600', bgColor: 'bg-blue-100' };
      case 'grade':
        return { icon: '📊', color: 'text-green-600', bgColor: 'bg-green-100' };
      case 'course':
        return { icon: '📚', color: 'text-purple-600', bgColor: 'bg-purple-100' };
      case 'system':
        return { icon: '⚙️', color: 'text-gray-600', bgColor: 'bg-gray-100' };
      default:
        return { icon: '🔔', color: 'text-gray-600', bgColor: 'bg-gray-100' };
    }
  }

  function getNotificationTypeLabel(type: string) {
    switch (type.toLowerCase()) {
      case 'assignment': return 'Assignment';
      case 'grade': return 'Grade';
      case 'course': return 'Course';
      case 'system': return 'System';
      default: return 'Notification';
    }
  }

  function handleMarkAsRead() {
    return async ({ result, update }: { result: any, update: () => Promise<void> }) => {
      if (result.type === 'success') {
        await update();
      }
    };
  }

  const statusOptions = [
    { value: 'all', label: 'All Notifications', count: data.stats.total },
    { value: 'unread', label: 'Unread', count: data.stats.unread },
    { value: 'read', label: 'Read', count: data.stats.read }
  ];

  const typeOptions = [
    { value: 'all', label: 'All Types', count: data.stats.total },
    { value: 'assignment', label: 'Assignment', count: data.stats.assignment },
    { value: 'grade', label: 'Grade', count: data.stats.grade },
    { value: 'course', label: 'Course', count: data.stats.course },
    { value: 'system', label: 'System', count: data.stats.system }
  ];
</script>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <div class="bg-white shadow-sm border-b">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="py-6">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Notifications</h1>
            <p class="text-sm text-gray-600 mt-1">
              Stay updated with your courses and assignments
            </p>
          </div>
          <div class="flex items-center space-x-4">
            <!-- Mark All as Read -->
            {#if data.stats.unread > 0}
              <form method="POST" action="?/markAllAsRead" use:enhance={handleMarkAsRead}>
                <button
                  type="submit"
                  class="px-3 py-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                >
                  Mark all as read
                </button>
              </form>
            {/if}
            
            <div class="text-sm text-gray-600">
              {data.notifications.length} of {data.pagination.total} notification{data.pagination.total !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Statistics Cards -->
    <div class="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
      <div class="bg-white rounded-lg shadow-sm border p-4 text-center">
        <p class="text-2xl font-bold text-gray-900">{data.stats.total}</p>
        <p class="text-xs text-gray-600">Total</p>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-4 text-center">
        <p class="text-2xl font-bold text-orange-600">{data.stats.unread}</p>
        <p class="text-xs text-gray-600">Unread</p>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-4 text-center">
        <p class="text-2xl font-bold text-blue-600">{data.stats.assignment}</p>
        <p class="text-xs text-gray-600">Assignment</p>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-4 text-center">
        <p class="text-2xl font-bold text-green-600">{data.stats.grade}</p>
        <p class="text-xs text-gray-600">Grade</p>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-4 text-center">
        <p class="text-2xl font-bold text-purple-600">{data.stats.course}</p>
        <p class="text-xs text-gray-600">Course</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-lg shadow-sm border p-6 mb-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div class="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
          <!-- Status Filter -->
          <div>
            <label for="status-filter" class="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              id="status-filter"
              bind:value={selectedStatus}
              onchange={updateFilters}
              class="block rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm"
            >
              {#each statusOptions as option}
                <option value={option.value}>
                  {option.label} ({option.count})
                </option>
              {/each}
            </select>
          </div>

          <!-- Type Filter -->
          <div>
            <label for="type-filter" class="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select
              id="type-filter"
              bind:value={selectedType}
              onchange={updateFilters}
              class="block rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm"
            >
              {#each typeOptions as option}
                <option value={option.value}>
                  {option.label} ({option.count})
                </option>
              {/each}
            </select>
          </div>
        </div>

        <div class="text-sm text-gray-600">
          Page {data.pagination.page} of {data.pagination.pages}
        </div>
      </div>
    </div>

    <!-- Notifications List -->
    {#if data.notifications.length === 0}
      <div class="text-center py-12 bg-white rounded-lg shadow-sm border">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-5 5-5-5h5v-12h-5l5-5 5 5h-5v12z" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">No notifications found</h3>
        <p class="mt-1 text-sm text-gray-500">
          {selectedStatus !== 'all' || selectedType !== 'all' ? 'Try adjusting your filters.' : 'You\'re all caught up!'}
        </p>
      </div>
    {:else}
      <div class="space-y-2">
        {#each data.notifications as notification}
          {@const iconData = getNotificationIcon(notification.type)}
          <div class="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow {notification.isRead ? 'opacity-75' : ''}">
            <div class="p-4">
              <div class="flex items-start space-x-4">
                <!-- Notification Icon -->
                <div class="flex-shrink-0">
                  <div class="w-10 h-10 {iconData.bgColor} rounded-full flex items-center justify-center">
                    <span class="text-lg">{iconData.icon}</span>
                  </div>
                </div>

                <!-- Notification Content -->
                <div class="flex-1 min-w-0">
                  <div class="flex items-start justify-between">
                    <div class="flex-1">
                      <div class="flex items-center space-x-2 mb-1">
                        <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium {iconData.color} {iconData.bgColor}">
                          {getNotificationTypeLabel(notification.type)}
                        </span>
                        {#if !notification.isRead}
                          <div class="w-2 h-2 bg-blue-500 rounded-full"></div>
                        {/if}
                      </div>

                      <p class="text-sm font-medium text-gray-900 mb-1">{notification.title}</p>
                      <p class="text-sm text-gray-700 mb-2">{notification.message}</p>
                      
                      <div class="flex items-center space-x-4 text-xs text-gray-500">
                        <span>{formatDate(notification.sentAt)}</span>
                      </div>
                    </div>

                    <!-- Notification Actions -->
                    <div class="flex items-center space-x-2 ml-4">
                      {#if !notification.isRead}
                        <form method="POST" action="?/markAsRead" use:enhance={handleMarkAsRead}>
                          <input type="hidden" name="notificationId" value={notification.id} />
                          <button
                            type="submit"
                            class="text-blue-600 hover:text-blue-800 text-sm font-medium"
                            title="Mark as read"
                          >
                            Mark read
                          </button>
                        </form>
                      {/if}

                      <form method="POST" action="?/deleteNotification" use:enhance={handleMarkAsRead}>
                        <input type="hidden" name="notificationId" value={notification.id} />
                        <button
                          type="submit"
                          class="text-red-600 hover:text-red-800 text-sm"
                          title="Delete notification"
                        >
                          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        {/each}
      </div>

      <!-- Pagination -->
      {#if data.pagination.pages > 1}
        <div class="mt-8 flex items-center justify-between">
          <div class="text-sm text-gray-700">
            Showing {((data.pagination.page - 1) * data.pagination.limit) + 1} to {Math.min(data.pagination.page * data.pagination.limit, data.pagination.total)} of {data.pagination.total} results
          </div>
          
          <nav class="flex space-x-2">
            {#if data.pagination.page > 1}
              <a
                href="?page={data.pagination.page - 1}{selectedStatus !== 'all' ? `&status=${selectedStatus}` : ''}{selectedType !== 'all' ? `&type=${selectedType}` : ''}"
                class="px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Previous
              </a>
            {/if}

            {#each Array.from({length: Math.min(5, data.pagination.pages)}, (_, i) => {
              const startPage = Math.max(1, data.pagination.page - 2);
              return startPage + i;
            }).filter(page => page <= data.pagination.pages) as page}
              <a
                href="?page={page}{selectedStatus !== 'all' ? `&status=${selectedStatus}` : ''}{selectedType !== 'all' ? `&type=${selectedType}` : ''}"
                class="px-3 py-2 text-sm font-medium {page === data.pagination.page ? 'text-blue-600 bg-blue-50 border-blue-500' : 'text-gray-500 hover:text-gray-700 border-gray-300 hover:bg-gray-50'} border rounded-md"
              >
                {page}
              </a>
            {/each}

            {#if data.pagination.page < data.pagination.pages}
              <a
                href="?page={data.pagination.page + 1}{selectedStatus !== 'all' ? `&status=${selectedStatus}` : ''}{selectedType !== 'all' ? `&type=${selectedType}` : ''}"
                class="px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Next
              </a>
            {/if}
          </nav>
        </div>
      {/if}
    {/if}
  </div>
</div>