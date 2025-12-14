<script lang="ts">
    import { onMount, onDestroy } from 'svelte';

    let activeBatchJobs: any[] = [];
    let scheduledJobs: any[] = [];
    let recentActivityData: any[] = [];
    let pollingInterval: any;
    
    // Stats calculation
    let stats = {
        sent: 0,
        campaigns: 0,
        pending: 0,
        failed: 0
    };

    async function fetchDashboardData() {
        try {
            // Fetch live job data
            const dashboardRes = await fetch('/dashboard/data');
            const dashboardResult = await dashboardRes.json();
            
            if (dashboardResult.success) {
                activeBatchJobs = dashboardResult.data.batch ? [dashboardResult.data.batch] : [];
                scheduledJobs = dashboardResult.data.scheduledJobs || [];
            }

            // Fetch logs/stats from report endpoint (without modifying backend dashboard route)
            const reportRes = await fetch('/report');
            const reportResult = await reportRes.json();

            if (reportResult.success) {
                const logs = reportResult.data.logs || [];
                const logStats = reportResult.data.stats || { sent: 0, failed: 0, errors: 0, total: 0 };
                
                // 1. Total Sent (All time)
                let totalSent = logStats.sent;

                // 2. Failed Emails (All time)
                let totalFailed = logStats.failed + logStats.errors;

                // 3. Pending Emails (Live)
                // Active batch pending
                let batchPending = 0;
                if (activeBatchJobs.length > 0 && activeBatchJobs[0].totalContacts) {
                    batchPending = activeBatchJobs[0].totalContacts - (activeBatchJobs[0].emailsSent || 0);
                }
                // Scheduled jobs pending
                let scheduledPending = scheduledJobs.reduce((sum: number, job: any) => sum + (job.contact_count || 0), 0);
                
                let totalPending = batchPending + scheduledPending;

                // 4. Total Campaigns
                // Extract unique campaigns from logs (assuming ID format or relying on total logs if simpler)
                // Using subject as a proxy for campaign if IDs aren't clean, or just unique log groups
                // A better proxy: unique 'batch_*' or 'sched_*' prefixes in log IDs
                const uniqueCampaignIds = new Set(
                    logs.map((log: any) => {
                        const parts = log.id ? log.id.split('_') : [];
                        if (parts.length >= 2) return `${parts[0]}_${parts[1]}`;
                        return log.id;
                    })
                );
                
                let activeCount = activeBatchJobs.length > 0 ? 1 : 0;
                let scheduledCount = scheduledJobs.length;
                let totalCampaigns = uniqueCampaignIds.size + activeCount + scheduledCount;


                stats = {
                    sent: totalSent,
                    campaigns: totalCampaigns,
                    pending: totalPending,
                    failed: totalFailed
                };

                // 5. Recent Activity
                // Sort logs by timestamp desc
                recentActivityData = [...logs]
                    .sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                    .slice(0, 5)
                    .map((log: any) => ({
                        title: log.subject || 'No Subject',
                        recipients: log.email, // Assuming 'email' field in log represents recipient
                        status: log.status,
                        date: log.timestamp
                    }));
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

    function formatDate(dateString: string) {
        if (!dateString) return '';
        const date = new Date(dateString);
        const today = new Date();
        if (date.toDateString() === today.toDateString()) {
             return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
        return date.toLocaleDateString();
    }

</script>

<div class="space-y-8">
    <!-- Header -->
    <div>
        <h1 class="text-3xl font-bold text-white">Dashboard</h1>
        <p class="text-gray-400 mt-1">Welcome back! Here's an overview of your email campaigns.</p>
    </div>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <!-- Total Emails Sent -->
        <div class="bg-[#151921] p-6 rounded-xl border border-gray-800 relative overflow-hidden group hover:border-gray-700 transition-colors">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <p class="text-gray-400 text-sm font-medium">Total Emails Sent</p>
                    <h3 class="text-3xl font-bold text-white mt-1">{stats.sent.toLocaleString()}</h3>
                </div>
                <div class="p-2 bg-[#1c232e] rounded-lg text-green-500">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                </div>
            </div>
            <div class="flex items-center gap-2">
                <span class="text-green-500 text-sm font-medium">All time</span>
            </div>
            <!-- Decorative circle -->
            <div class="absolute -right-4 -bottom-4 w-24 h-24 bg-green-500/5 rounded-full blur-xl group-hover:bg-green-500/10 transition-colors"></div>
        </div>

        <!-- Active Campaigns -->
        <div class="bg-[#151921] p-6 rounded-xl border border-gray-800 relative overflow-hidden group hover:border-gray-700 transition-colors">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <p class="text-gray-400 text-sm font-medium">Campaigns</p>
                    <h3 class="text-3xl font-bold text-white mt-1">{stats.campaigns.toLocaleString()}</h3>
                </div>
                <div class="p-2 bg-[#1c232e] rounded-lg text-blue-500">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                </div>
            </div>
            <div class="flex items-center gap-2">
                <span class="text-gray-400 text-sm">Total campaigns</span>
            </div>
             <div class="absolute -right-4 -bottom-4 w-24 h-24 bg-green-500/5 rounded-full blur-xl group-hover:bg-green-500/10 transition-colors"></div>
        </div>

        <!-- Success Rate -->
        <div class="bg-[#151921] p-6 rounded-xl border border-gray-800 relative overflow-hidden group hover:border-gray-700 transition-colors">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <p class="text-gray-400 text-sm font-medium">Failed Emails</p>
                    <h3 class="text-3xl font-bold text-white mt-1">{stats.failed.toLocaleString()}</h3>
                </div>
                <div class="p-2 bg-[#1c232e] rounded-lg text-red-500">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                </div>
            </div>
            <div class="flex items-center gap-2">
                <span class="text-red-500 text-sm font-medium">Needs attention</span>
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
            {#if recentActivityData.length > 0}
                {#each recentActivityData as activity}
                    <div class="p-4 hover:bg-[#1c2029] transition-colors border-b border-gray-800 last:border-0 flex items-center justify-between group">
                        <div class="flex items-center gap-4">
                            <div class="p-2 bg-[#1c232e] rounded text-gray-400">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <div>
                                <h4 class="font-medium text-white">{activity.title}</h4>
                                <p class="text-sm text-gray-500">To: {activity.recipients}</p>
                            </div>
                        </div>
                        <div class="text-right">
                             <div class="flex flex-col items-end gap-1">
                                <span class="text-xs font-bold px-2 py-1 rounded-full 
                                    {activity.status === 'Sent' ? 'bg-green-500/20 text-green-500' : 
                                     activity.status === 'Failed' ? 'bg-red-500/20 text-red-500' : 'bg-gray-700 text-gray-300'}">
                                    {activity.status}
                                </span>
                                <span class="text-sm text-gray-500">{formatDate(activity.date)}</span>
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
