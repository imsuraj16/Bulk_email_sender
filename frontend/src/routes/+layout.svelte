<script lang="ts">
  import "../app.css";
  import { onMount } from 'svelte';
  import { auth } from '$lib/stores/auth';
  import Sidebar from '$lib/components/shared/Sidebar.svelte';
  import { page } from '$app/stores';
  
  onMount(async () => {
    // Check auth status on initial load
    await auth.checkAuth();
  });

  $: isAuthRoute = $page.url.pathname.startsWith('/login') || $page.url.pathname.startsWith('/register');
</script>

{#if isAuthRoute}
    <slot />
{:else}
    <div class="flex min-h-screen bg-[#0c0e12] text-gray-100">
      <Sidebar />
      
      <main class="flex-1 ml-64 p-8">
        <div class="max-w-7xl mx-auto">
          <slot />
        </div>
      </main>
    </div>
{/if}
