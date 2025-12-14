<script lang="ts">
  import { auth } from '$lib/stores/auth';
  import { page } from '$app/stores';
  
  let isMobileMenuOpen = false;
  
  function toggleMobileMenu() {
    isMobileMenuOpen = !isMobileMenuOpen;
  }
  
  function closeMobileMenu() {
    isMobileMenuOpen = false;
  }
  
  async function handleLogout() {
    await auth.logout();
    window.location.href = '/login';
  }
  
  $: isAuthenticated = $auth.isAuthenticated;
  $: user = $auth.user;
  $: activeRoute = $page.url.pathname;
</script>

<nav class="bg-white border-b border-gray-200">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="flex justify-between h-16">
      <div class="flex">
        <div class="flex-shrink-0 flex items-center">
          <a href="/" class="text-xl font-bold text-indigo-600">BulkMailer</a>
        </div>
        
        {#if isAuthenticated}
          <div class="hidden sm:ml-6 sm:flex sm:space-x-8">
            <a 
              href="/overview" 
              class="inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium {activeRoute.startsWith('/overview') ? 'border-indigo-500 text-gray-900' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}"
            >
              Dashboard
            </a>
            
            <a 
              href="/compose" 
              class="inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium {activeRoute.startsWith('/compose') ? 'border-indigo-500 text-gray-900' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}"
            >
              Compose
            </a>
            
            <a 
              href="/settings" 
              class="inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium {activeRoute.startsWith('/settings') ? 'border-indigo-500 text-gray-900' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}"
            >
              Settings
            </a>
            
             <a 
              href="/campaigns" 
              class="inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium {activeRoute.startsWith('/campaigns') ? 'border-indigo-500 text-gray-900' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}"
            >
              Campaigns
            </a>

            <a 
              href="/scheduled" 
              class="inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium {activeRoute.startsWith('/scheduled') ? 'border-indigo-500 text-gray-900' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}"
            >
              Scheduled
            </a>
          </div>
        {/if}
      </div>
      
      <div class="hidden sm:ml-6 sm:flex sm:items-center">
        {#if isAuthenticated}
          <div class="ml-3 relative flex items-center gap-4">
            <span class="text-sm text-gray-700">Hi, {user?.name}</span>
            <button 
              on:click={handleLogout}
              class="bg-white p-1 rounded-full text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <span class="sr-only">Log out</span>
              <svg class="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        {:else}
          <div class="flex space-x-4">
            <a href="/login" class="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">Log in</a>
            <a href="/register" class="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-md text-sm font-medium">Sign up</a>
          </div>
        {/if}
      </div>
      
      <div class="-mr-2 flex items-center sm:hidden">
        <button 
          on:click={toggleMobileMenu}
          type="button" 
          class="bg-white inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
        >
          <span class="sr-only">Open main menu</span>
          <svg class="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
    </div>
  </div>

  {#if isMobileMenuOpen}
    <div class="sm:hidden">
      {#if isAuthenticated}
        <div class="pt-2 pb-3 space-y-1">
          <a href="/overview" class="bg-indigo-50 border-indigo-500 text-indigo-700 block pl-3 pr-4 py-2 border-l-4 text-base font-medium">Dashboard</a>
          <a href="/compose" class="border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700 block pl-3 pr-4 py-2 border-l-4 text-base font-medium">Compose</a>
          <a href="/settings" class="border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700 block pl-3 pr-4 py-2 border-l-4 text-base font-medium">Settings</a>
          <a href="/campaigns" class="border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700 block pl-3 pr-4 py-2 border-l-4 text-base font-medium">Campaigns</a>
           <a href="/scheduled" class="border-transparent text-gray-500 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700 block pl-3 pr-4 py-2 border-l-4 text-base font-medium">Scheduled</a>
        </div>
        <div class="pt-4 pb-4 border-t border-gray-200">
          <div class="flex items-center px-4">
            <div class="ml-3">
              <div class="text-base font-medium text-gray-800">{user?.name}</div>
              <div class="text-sm font-medium text-gray-500">{user?.email}</div>
            </div>
          </div>
          <div class="mt-3 space-y-1">
            <button on:click={handleLogout} class="block w-full text-left px-4 py-2 text-base font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-100">Sign out</button>
          </div>
        </div>
      {:else}
        <div class="pt-2 pb-3 space-y-1">
          <a href="/login" class="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">Log in</a>
          <a href="/register" class="block px-3 py-2 rounded-md text-base font-medium text-indigo-700 hover:text-indigo-900 hover:bg-indigo-50">Sign up</a>
        </div>
      {/if}
    </div>
  {/if}
</nav>
