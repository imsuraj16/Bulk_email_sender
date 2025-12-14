<script lang="ts">
  import { page } from '$app/stores';
  import { auth } from '$lib/stores/auth';

  $: activeRoute = $page.url.pathname;

  async function handleLogout() {
    await auth.logout();
    window.location.href = '/login';
  }
</script>

<aside class="w-64 bg-[#0f1115] text-gray-400 flex flex-col h-screen border-r border-gray-800 fixed left-0 top-0 z-50">
  <div class="px-6 py-8">
    <div class="flex items-center gap-3 text-white mb-8">
      <div class="bg-green-500 rounded p-1">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
        </svg>
      </div>
      <span class="font-bold text-xl">MailForge</span>
    </div>

    <nav class="space-y-2">
      <a 
        href="/overview" 
        class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors {activeRoute.startsWith('/overview') ? 'bg-green-500 text-black font-medium' : 'hover:bg-gray-800 text-gray-400'}"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
        Dashboard
      </a>

      <a 
        href="/compose" 
        class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors {activeRoute.startsWith('/compose') ? 'bg-green-500 text-black font-medium' : 'hover:bg-gray-800 text-gray-400'}"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
        Compose
      </a>

      <a 
        href="/campaigns" 
        class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors {activeRoute.startsWith('/campaigns') ? 'bg-green-500 text-black font-medium' : 'hover:bg-gray-800 text-gray-400'}"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Campaigns
      </a>

      <a 
        href="/settings" 
        class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors {activeRoute.startsWith('/settings') ? 'bg-green-500 text-black font-medium' : 'hover:bg-gray-800 text-gray-400'}"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        Settings
      </a>
    </nav>
  </div>

  <div class="mt-auto p-4 border-t border-gray-800">
    <button 
      on:click={handleLogout}
      class="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-400 hover:text-white transition-colors w-full"
    >
      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
      </svg>
      Logout
    </button>
  </div>
</aside>
