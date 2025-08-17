<script lang="ts">
  interface Column {
    key: string;
    label: string;
    sortable?: boolean;
    width?: string;
    type?: 'text' | 'badge' | 'date' | 'actions';
    render?: (value: any, row: any) => string;
  }

  interface Props {
    data: any[];
    columns: Column[];
    searchable?: boolean;
    searchPlaceholder?: string;
    itemsPerPage?: number;
    onRowClick?: (row: any) => void;
    bulkActions?: Array<{ label: string; action: (selectedIds: string[]) => void; destructive?: boolean }>;
  }

  let {
    data,
    columns,
    searchable = true,
    searchPlaceholder = "Search...",
    itemsPerPage = 10,
    onRowClick,
    bulkActions = []
  }: Props = $props();

  let searchQuery = $state('');
  let sortColumn = $state<string>('');
  let sortDirection = $state<'asc' | 'desc'>('asc');
  let currentPage = $state(1);
  let selectedRows = $state(new Set<string>());

  let filteredData = $derived.by(() => {
    let filtered = data;

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(row =>
        columns.some(col => {
          const value = row[col.key];
          return value?.toString().toLowerCase().includes(query);
        })
      );
    }

    // Apply sorting
    if (sortColumn) {
      filtered = [...filtered].sort((a, b) => {
        const aVal = a[sortColumn];
        const bVal = b[sortColumn];
        
        let comparison = 0;
        if (aVal < bVal) comparison = -1;
        if (aVal > bVal) comparison = 1;
        
        return sortDirection === 'desc' ? -comparison : comparison;
      });
    }

    return filtered;
  });

  let paginatedData = $derived.by(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  });

  let totalPages = $derived(Math.ceil(filteredData.length / itemsPerPage));

  function handleSort(column: Column) {
    if (!column.sortable) return;
    
    if (sortColumn === column.key) {
      sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      sortColumn = column.key;
      sortDirection = 'asc';
    }
  }

  function handleRowSelect(id: string, checked: boolean) {
    if (checked) {
      selectedRows.add(id);
    } else {
      selectedRows.delete(id);
    }
    selectedRows = new Set(selectedRows);
  }

  function handleSelectAll(checked: boolean) {
    if (checked) {
      paginatedData.forEach(row => selectedRows.add(row.id));
    } else {
      selectedRows.clear();
    }
    selectedRows = new Set(selectedRows);
  }

  function getBadgeClass(value: string): string {
    switch (value?.toLowerCase()) {
      case 'admin': return 'bg-red-100 text-red-800 ring-red-600/20';
      case 'instructor': return 'bg-blue-100 text-blue-800 ring-blue-600/20';
      case 'student': return 'bg-green-100 text-green-800 ring-green-600/20';
      case 'active': return 'bg-green-100 text-green-800 ring-green-600/20';
      case 'inactive': return 'bg-gray-100 text-gray-800 ring-gray-600/20';
      default: return 'bg-gray-100 text-gray-800 ring-gray-600/20';
    }
  }

  function formatDate(date: string | Date): string {
    return new Date(date).toLocaleDateString();
  }

  function formatCellValue(column: Column, value: any, row: any): string {
    if (column.render) {
      return column.render(value, row);
    }
    
    switch (column.type) {
      case 'date':
        return formatDate(value);
      default:
        return value?.toString() || '';
    }
  }
</script>

<div class="bg-white shadow rounded-lg">
  <!-- Header with search and bulk actions -->
  <div class="px-4 py-5 sm:p-6 border-b border-gray-200">
    <div class="flex items-center justify-between">
      <div class="flex-1 max-w-lg">
        {#if searchable}
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              bind:value={searchQuery}
              placeholder={searchPlaceholder}
              class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
          </div>
        {/if}
      </div>

      {#if bulkActions.length > 0 && selectedRows.size > 0}
        <div class="flex items-center space-x-2">
          <span class="text-sm text-gray-500">{selectedRows.size} selected</span>
          {#each bulkActions as action}
            <button
              onclick={() => action.action([...selectedRows])}
              class="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded {action.destructive 
                ? 'text-red-700 bg-red-100 hover:bg-red-200' 
                : 'text-blue-700 bg-blue-100 hover:bg-blue-200'}"
            >
              {action.label}
            </button>
          {/each}
        </div>
      {/if}
    </div>
  </div>

  <!-- Table -->
  <div class="overflow-hidden">
    <table class="min-w-full divide-y divide-gray-200">
      <thead class="bg-gray-50">
        <tr>
          {#if bulkActions.length > 0}
            <th scope="col" class="px-6 py-3 text-left">
              <input
                type="checkbox"
                checked={paginatedData.length > 0 && paginatedData.every(row => selectedRows.has(row.id))}
                onchange={(e) => handleSelectAll(e.currentTarget.checked)}
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </th>
          {/if}
          {#each columns as column}
            <th
              scope="col"
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider {column.sortable ? 'cursor-pointer hover:bg-gray-100' : ''}"
              style={column.width ? `width: ${column.width}` : ''}
              onclick={() => handleSort(column)}
            >
              <div class="flex items-center space-x-1">
                <span>{column.label}</span>
                {#if column.sortable}
                  <svg class="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    {#if sortColumn === column.key}
                      {#if sortDirection === 'asc'}
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" />
                      {:else}
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                      {/if}
                    {:else}
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                    {/if}
                  </svg>
                {/if}
              </div>
            </th>
          {/each}
        </tr>
      </thead>
      <tbody class="bg-white divide-y divide-gray-200">
        {#each paginatedData as row, index}
          <tr 
            class="{onRowClick ? 'cursor-pointer hover:bg-gray-50' : ''} {index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}"
            onclick={() => onRowClick?.(row)}
          >
            {#if bulkActions.length > 0}
              <td class="px-6 py-4 whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={selectedRows.has(row.id)}
                  onchange={(e) => handleRowSelect(row.id, e.currentTarget.checked)}
                  onclick={(e) => e.stopPropagation()}
                  class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
              </td>
            {/if}
            {#each columns as column}
              <td class="px-6 py-4 whitespace-nowrap text-sm">
                {#if column.type === 'badge'}
                  <span class="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset {getBadgeClass(row[column.key])}">
                    {row[column.key]}
                  </span>
                {:else if column.type === 'actions'}
                  <div onclick={(e) => e.stopPropagation()}>
                    {@html row[column.key]}
                  </div>
                {:else}
                  <span class="text-gray-900">
                    {formatCellValue(column, row[column.key], row)}
                  </span>
                {/if}
              </td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>

    {#if paginatedData.length === 0}
      <div class="text-center py-12">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">No data found</h3>
        <p class="mt-1 text-sm text-gray-500">
          {searchQuery ? 'Try adjusting your search terms.' : 'No items to display.'}
        </p>
      </div>
    {/if}
  </div>

  <!-- Pagination -->
  {#if totalPages > 1}
    <div class="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
      <div class="flex-1 flex justify-between sm:hidden">
        <button
          onclick={() => currentPage = Math.max(1, currentPage - 1)}
          disabled={currentPage === 1}
          class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <button
          onclick={() => currentPage = Math.min(totalPages, currentPage + 1)}
          disabled={currentPage === totalPages}
          class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
      <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
        <div>
          <p class="text-sm text-gray-700">
            Showing <span class="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span>
            to <span class="font-medium">{Math.min(currentPage * itemsPerPage, filteredData.length)}</span>
            of <span class="font-medium">{filteredData.length}</span> results
          </p>
        </div>
        <div>
          <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
            <button
              onclick={() => currentPage = Math.max(1, currentPage - 1)}
              disabled={currentPage === 1}
              class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span class="sr-only">Previous</span>
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {#each Array.from({ length: totalPages }, (_, i) => i + 1) as page}
              {#if page === 1 || page === totalPages || (page >= currentPage - 2 && page <= currentPage + 2)}
                <button
                  onclick={() => currentPage = page}
                  class="relative inline-flex items-center px-4 py-2 border text-sm font-medium {page === currentPage 
                    ? 'z-10 bg-blue-50 border-blue-500 text-blue-600' 
                    : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'}"
                >
                  {page}
                </button>
              {:else if page === currentPage - 3 || page === currentPage + 3}
                <span class="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                  ...
                </span>
              {/if}
            {/each}

            <button
              onclick={() => currentPage = Math.min(totalPages, currentPage + 1)}
              disabled={currentPage === totalPages}
              class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span class="sr-only">Next</span>
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </nav>
        </div>
      </div>
    </div>
  {/if}
</div>