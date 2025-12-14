<script lang="ts">
  import SmtpConfigs from '$lib/components/dashboard/SmtpConfigs.svelte';
  import { auth } from '$lib/stores/auth';
  
  let activeTab = 'profile';
  
  const tabs = [
    { id: 'profile', label: 'Profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    { id: 'smtp', label: 'SMTP', icon: 'M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01' }
  ];
</script>

<div class="space-y-8">
  <div>
    <h1 class="text-3xl font-bold text-white mb-2">Settings</h1>
    <p class="text-gray-400">Manage your account and email configuration</p>
  </div>

  <div class="flex gap-2 border-b border-gray-800 pb-1">
    {#each tabs as tab}
      <button 
        class="flex items-center gap-2 px-4 py-2 {activeTab === tab.id ? 'bg-[#1f2937] text-white border-b-2 border-green-500' : 'text-gray-400 hover:text-white hover:bg-[#1a1d21]'} rounded-t-lg transition-all"
        on:click={() => activeTab = tab.id}
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d={tab.icon} />
        </svg>
        {tab.label}
      </button>
    {/each}
  </div>

  <div class="bg-[#0f1115] border border-gray-800 rounded-lg p-6">
    {#if activeTab === 'profile'}
      <div>
        <h2 class="text-xl font-bold text-white mb-2">Profile Information</h2>
        <p class="text-gray-400 mb-8">Update your personal information and email address</p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div class="space-y-2">
            <label for="profile-name" class="block text-gray-400 text-sm">Full Name</label>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </span>
              <input id="profile-name" type="text" value={$auth.user?.name || ''} class="w-full bg-[#161b22] border border-gray-700 text-white rounded-lg py-3 pl-10 pr-4 focus:outline-none focus:border-green-500" readonly>
            </div>
          </div>

          <div class="space-y-2">
            <label for="profile-email" class="block text-gray-400 text-sm">Email Address</label>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </span>
              <input id="profile-email" type="email" value={$auth.user?.email || ''} class="w-full bg-[#161b22] border border-gray-700 text-white rounded-lg py-3 pl-10 pr-4 focus:outline-none focus:border-green-500" readonly>
            </div>
          </div>
        </div>

        <div class="space-y-2">
          <label for="profile-company" class="block text-gray-400 text-sm">Company (Optional)</label>
          <input id="profile-company" type="text" value="" class="w-full bg-[#161b22] border border-gray-700 text-white rounded-lg py-3 px-4 focus:outline-none focus:border-green-500" readonly>
        </div>
      </div>
    {:else if activeTab === 'smtp'}
      <SmtpConfigs />
    {/if}
  </div>
</div>
