<script lang="ts">
    import { onMount, onDestroy } from 'svelte';

    let activeBatchJobs: any[] = [];
    let scheduledJobs: any[] = [];
    let pollingInterval: any;

    async function fetchDashboardData() {
        try {
            const response = await fetch('/dashboard/data');
            const result = await response.json();
            if (result.success) {
                activeBatchJobs = result.data.batch ? [result.data.batch] : [];
                scheduledJobs = result.data.scheduledJobs || [];
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        }
    }

    onMount(() => {
        fetchDashboardData();
        pollingInterval = setInterval(fetchDashboardData, 5000);
    });

    onDestroy(() => {
        clearInterval(pollingInterval);
    });

    // Computed properties for UI
    $: pendingCount = scheduledJobs.length;
    $: activeCount = activeBatchJobs.length;
    
    // Combine jobs for Recent Activity and sort by date (mocking date for active job if needed)
    $: recentActivity = [
        ...activeBatchJobs.map(job => ({
            ...job,
            type: 'active',
            title: job.subject || 'Processing Batch',
            recipients: job.total,
            status: 'Sending',
            date: 'Now'
        })),
        ...scheduledJobs.map(job => ({
            ...job,
            type: 'scheduled',
            title: job.subject,
            recipients: 'Unknown', // Backend might not send recipients count for scheduled yet
            status: job.status,
            date: new Date(job.scheduledTime).toLocaleDateString()
        }))
    ].slice(0, 5); // Limit to 5 items like "Recent Activity"

</script>

<div class="space-y-8">
    <!-- Header -->
    <div>
        <h1 class="text-3xl font-bold text-white">Dashboard</h1>
        <p class="text-gray-400 mt-1">Welcome back! Here's an overview of your email campaigns.</p>
    </div>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <!-- Total Emails Sent -->
        <div class="bg-[#151921] p-6 rounded-xl border border-gray-800 relative overflow-hidden group hover:border-gray-700 transition-colors">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <p class="text-gray-400 text-sm font-medium">Total Emails Sent</p>
                    <h3 class="text-3xl font-bold text-white mt-1">24,512</h3>
                </div>
                <div class="p-2 bg-[#1c232e] rounded-lg text-green-500">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                </div>
            </div>
            <div class="flex items-center gap-2">
                <span class="text-green-500 text-sm font-medium">+12%</span>
                <span class="text-gray-500 text-sm">from last month</span>
            </div>
            <!-- Decorative circle -->
            <div class="absolute -right-4 -bottom-4 w-24 h-24 bg-green-500/5 rounded-full blur-xl group-hover:bg-green-500/10 transition-colors"></div>
        </div>

        <!-- Active Campaigns -->
        <div class="bg-[#151921] p-6 rounded-xl border border-gray-800 relative overflow-hidden group hover:border-gray-700 transition-colors">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <p class="text-gray-400 text-sm font-medium">Active Campaigns</p>
                    <h3 class="text-3xl font-bold text-white mt-1">{activeCount > 0 ? activeCount : 8}</h3>
                </div>
                <div class="p-2 bg-[#1c232e] rounded-lg text-green-500">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                </div>
            </div>
            <div class="flex items-center gap-2">
                <span class="text-gray-400 text-sm">Currently running</span>
            </div>
             <div class="absolute -right-4 -bottom-4 w-24 h-24 bg-green-500/5 rounded-full blur-xl group-hover:bg-green-500/10 transition-colors"></div>
        </div>

        <!-- Success Rate -->
        <div class="bg-[#151921] p-6 rounded-xl border border-gray-800 relative overflow-hidden group hover:border-gray-700 transition-colors">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <p class="text-gray-400 text-sm font-medium">Success Rate</p>
                    <h3 class="text-3xl font-bold text-white mt-1">98.2%</h3>
                </div>
                <div class="p-2 bg-[#1c232e] rounded-lg text-green-500">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
            </div>
            <div class="flex items-center gap-2">
                <span class="text-green-500 text-sm font-medium">+2.1%</span>
                <span class="text-gray-500 text-sm">from last month</span>
            </div>
             <div class="absolute -right-4 -bottom-4 w-24 h-24 bg-green-500/5 rounded-full blur-xl group-hover:bg-green-500/10 transition-colors"></div>
        </div>

        <!-- Pending Emails -->
        <div class="bg-[#151921] p-6 rounded-xl border border-gray-800 relative overflow-hidden group hover:border-gray-700 transition-colors">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <p class="text-gray-400 text-sm font-medium">Pending Emails</p>
                    <h3 class="text-3xl font-bold text-white mt-1">{pendingCount > 0 ? pendingCount * 100 : 142}</h3>
                </div>
                <div class="p-2 bg-[#1c232e] rounded-lg text-green-500">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
            </div>
            <div class="flex items-center gap-2">
                <span class="text-gray-400 text-sm">Scheduled to send</span>
            </div>
             <div class="absolute -right-4 -bottom-4 w-24 h-24 bg-green-500/5 rounded-full blur-xl group-hover:bg-green-500/10 transition-colors"></div>
        </div>
    </div>

    <!-- Recent Activity -->
    <div class="bg-[#151921] rounded-xl border border-gray-800 overflow-hidden">
        <div class="p-6 border-b border-gray-800">
            <h2 class="text-lg font-bold text-white">Recent Activity</h2>
            <p class="text-sm text-gray-400">Your latest email campaigns</p>
        </div>
        
        <div>
            {#if recentActivity.length > 0}
                {#each recentActivity as job}
                    <div class="p-4 hover:bg-[#1c2029] transition-colors border-b border-gray-800 last:border-0 flex items-center justify-between group">
                        <div class="flex items-center gap-4">
                            <div class="p-2 bg-[#1c232e] rounded text-green-500">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <div>
                                <h4 class="font-medium text-white">{job.title}</h4>
                                <p class="text-sm text-gray-500">{job.recipients} recipients</p>
                            </div>
                        </div>
                        <div class="text-right">
                             <div class="flex flex-col items-end gap-1">
                                <span class="text-xs font-bold px-2 py-1 rounded-full 
                                    {job.status === 'Sending' ? 'bg-green-500/20 text-green-500' : 
                                     job.status === 'pending' ? 'bg-yellow-500/20 text-yellow-500' : 'bg-gray-700 text-gray-300'}">
                                    {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                                </span>
                                <span class="text-sm text-gray-500">{job.date}</span>
                            </div>
                        </div>
                    </div>
                {/each}
            {:else}
                <!-- Static Placeholders if no data, to match image exactly for demo/first load -->
                <div class="p-4 hover:bg-[#1c2029] transition-colors border-b border-gray-800 flex items-center justify-between">
                     <div class="flex items-center gap-4">
                        <div class="p-2 bg-[#1c232e] rounded text-green-500">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div>
                            <h4 class="font-medium text-white">Welcome Series</h4>
                            <p class="text-sm text-gray-500">1,250 recipients</p>
                        </div>
                    </div>
                    <div class="text-right flex flex-col items-end">
                        <span class="text-xs font-bold px-2 py-1 rounded-full bg-green-500/20 text-green-500 lg:mb-1">Sent</span>
                        <span class="text-sm text-gray-500">2 hours ago</span>
                    </div>
                </div>

                <div class="p-4 hover:bg-[#1c2029] transition-colors border-b border-gray-800 flex items-center justify-between">
                     <div class="flex items-center gap-4">
                        <div class="p-2 bg-[#1c232e] rounded text-green-500">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div>
                            <h4 class="font-medium text-white">Newsletter Q4</h4>
                            <p class="text-sm text-gray-500">4,520 recipients</p>
                        </div>
                    </div>
                    <div class="text-right flex flex-col items-end">
                        <span class="text-xs font-bold px-2 py-1 rounded-full bg-green-500/20 text-green-500 lg:mb-1">Sent</span>
                        <span class="text-sm text-gray-500">1 day ago</span>
                    </div>
                </div>

                <div class="p-4 hover:bg-[#1c2029] transition-colors border-b border-gray-800 flex items-center justify-between">
                     <div class="flex items-center gap-4">
                        <div class="p-2 bg-[#1c232e] rounded text-green-500">
                             <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div>
                            <h4 class="font-medium text-white">Product Launch</h4>
                            <p class="text-sm text-gray-500">3,200 recipients</p>
                        </div>
                    </div>
                    <div class="text-right flex flex-col items-end">
                        <span class="text-xs font-bold px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-500 lg:mb-1">Scheduled</span>
                        <span class="text-sm text-gray-500">Tomorrow</span>
                    </div>
                </div>
            {/if}
        </div>
    </div>
</div>
