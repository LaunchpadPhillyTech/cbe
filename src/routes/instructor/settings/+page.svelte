<script lang="ts">
  import type { PageData, ActionData } from './$types';
  import ProfileSettings from '$lib/components/ProfileSettings.svelte';
  
  let { data, form }: { data: PageData, form: ActionData } = $props();
</script>

<ProfileSettings 
  user={data.user} 
  preferences={data.preferences} 
  stats={data.stats} 
  form={form} 
  baseUrl="/instructor" 
/>