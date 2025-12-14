<script>
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { auth } from '$lib/stores/auth';

  onMount(async () => {
    // Wait for auth check in layout
    if ($auth.isAuthenticated) {
      goto('/dashboard');
    } else {
      goto('/login');
    }
  });

  $: if ($auth.isAuthenticated) {
      goto('/dashboard');
  }
</script>

<div class="flex items-center justify-center h-[50vh]">
  <div class="text-center">
    <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
    <p class="text-gray-500">Redirecting...</p>
  </div>
</div>
