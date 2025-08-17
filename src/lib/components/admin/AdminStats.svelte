<script lang="ts">
  interface StatItem {
    label: string;
    value: string | number;
    change?: {
      value: number;
      type: 'increase' | 'decrease';
      period: string;
    };
    icon?: string;
    color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'gray';
    href?: string;
  }

  interface Props {
    stats: StatItem[];
    columns?: number;
  }

  let { stats, columns = 4 }: Props = $props();

  function getColorClasses(color: string = 'gray') {
    switch (color) {
      case 'blue':
        return {
          icon: 'text-blue-600',
          bg: 'bg-blue-50'
        };
      case 'green':
        return {
          icon: 'text-green-600',
          bg: 'bg-green-50'
        };
      case 'yellow':
        return {
          icon: 'text-yellow-600',
          bg: 'bg-yellow-50'
        };
      case 'red':
        return {
          icon: 'text-red-600',
          bg: 'bg-red-50'
        };
      case 'purple':
        return {
          icon: 'text-purple-600',
          bg: 'bg-purple-50'
        };
      default:
        return {
          icon: 'text-gray-600',
          bg: 'bg-gray-50'
        };
    }
  }

  function formatValue(value: string | number): string {
    if (typeof value === 'number') {
      // Format large numbers with commas
      return value.toLocaleString();
    }
    return value.toString();
  }

  let gridClasses = $derived(() => {
    switch (columns) {
      case 1: return 'grid-cols-1';
      case 2: return 'grid-cols-1 sm:grid-cols-2';
      case 3: return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
      case 4: return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
      case 5: return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5';
      case 6: return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6';
      default: return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
    }
  });
</script>

<div class="grid {gridClasses} gap-4">
  {#each stats as stat}
    {@const colors = getColorClasses(stat.color)}
    
    {#if stat.href}
      <a 
        href={stat.href}
        class="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow"
      >
      <div class="p-5">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <div class="w-8 h-8 {colors.bg} rounded-md flex items-center justify-center">
              {#if stat.icon}
                <span class="text-lg {colors.icon}">{stat.icon}</span>
              {:else}
                <svg class="w-5 h-5 {colors.icon}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              {/if}
            </div>
          </div>
          <div class="ml-5 w-0 flex-1">
            <dl>
              <dt class="text-sm font-medium text-gray-500 truncate">
                {stat.label}
              </dt>
              <dd class="flex items-baseline">
                <div class="text-2xl font-semibold text-gray-900">
                  {formatValue(stat.value)}
                </div>
                {#if stat.change}
                  <div class="ml-2 flex items-baseline text-sm font-semibold {stat.change.type === 'increase' ? 'text-green-600' : 'text-red-600'}">
                    {#if stat.change.type === 'increase'}
                      <svg class="self-center flex-shrink-0 h-3 w-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clip-rule="evenodd" />
                      </svg>
                      <span class="sr-only">Increased by</span>
                    {:else}
                      <svg class="self-center flex-shrink-0 h-3 w-3 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 12.586V5a1 1 0 012 0v7.586l2.293-2.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                      </svg>
                      <span class="sr-only">Decreased by</span>
                    {/if}
                    {Math.abs(stat.change.value)}%
                  </div>
                {/if}
              </dd>
              {#if stat.change}
                <dd class="text-xs text-gray-500 mt-1">
                  vs {stat.change.period}
                </dd>
              {/if}
            </dl>
          </div>
        </div>
      </div>
      <div class="bg-gray-50 px-5 py-3">
        <div class="text-sm">
          <span class="font-medium text-blue-600 hover:text-blue-500">View details</span>
        </div>
      </div>
      </a>
    {:else}
      <div class="bg-white overflow-hidden shadow rounded-lg">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 {colors.bg} rounded-md flex items-center justify-center">
                {#if stat.icon}
                  <span class="text-lg {colors.icon}">{stat.icon}</span>
                {:else}
                  <svg class="w-5 h-5 {colors.icon}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                {/if}
              </div>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">
                  {stat.label}
                </dt>
                <dd class="flex items-baseline">
                  <div class="text-2xl font-semibold text-gray-900">
                    {formatValue(stat.value)}
                  </div>
                  {#if stat.change}
                    <div class="ml-2 flex items-baseline text-sm font-semibold {stat.change.type === 'increase' ? 'text-green-600' : 'text-red-600'}">
                      {#if stat.change.type === 'increase'}
                        <svg class="self-center flex-shrink-0 h-3 w-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fill-rule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clip-rule="evenodd" />
                        </svg>
                        <span class="sr-only">Increased by</span>
                      {:else}
                        <svg class="self-center flex-shrink-0 h-3 w-3 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fill-rule="evenodd" d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 12.586V5a1 1 0 012 0v7.586l2.293-2.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                        </svg>
                        <span class="sr-only">Decreased by</span>
                      {/if}
                      {Math.abs(stat.change.value)}%
                    </div>
                  {/if}
                </dd>
                {#if stat.change}
                  <dd class="text-xs text-gray-500 mt-1">
                    vs {stat.change.period}
                  </dd>
                {/if}
              </dl>
            </div>
          </div>
        </div>
      </div>
    {/if}
  {/each}
</div>