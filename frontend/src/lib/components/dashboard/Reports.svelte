<script lang="ts">
    import { onMount, onDestroy } from 'svelte';
    import { slide } from 'svelte/transition';

    let rawLogs: any[] = [];
    let campaigns: any[] = [];
    let loading = true;
    let searchQuery = '';
    let statusFilter = 'All Status';
    let currentPage = 1;
    let itemsPerPage = 5;

    // Refresh Logic
    let autoRefresh = false;
    let refreshInterval: any;

    let activeBatchSubject = '';

    async function fetchReports() {
        try {
            loading = true;
            
            // Fetch logs and batch status in parallel
            const logsResPromise = fetch('/report');
            const batchResPromise = fetch('/batch-status').catch(() => null); // Silent fail

            const [logsRes, batchRes] = await Promise.all([logsResPromise, batchResPromise]);

            // Handle Batch Status
            if (batchRes && batchRes.ok) {
                try {
                    const batchData = await batchRes.json();
                    if (batchData.success && batchData.data.isRunning && batchData.data.currentJob) {
                        activeBatchSubject = batchData.data.currentJob.emailJob.subject;
                    } else {
                        activeBatchSubject = '';
                    }
                } catch (e) {
                    console.warn('Error parsing batch status', e);
                    activeBatchSubject = '';
                }
            } else {
                activeBatchSubject = '';
            }

            // Handle Logs
            if (logsRes.ok) {
                const logsResult = await logsRes.json();
                if (logsResult.success) {
                    rawLogs = logsResult.data.logs || [];
                    processCampaigns();
                }
            }
        } catch (e) {
            console.error('Error fetching reports', e);
        } finally {
            loading = false;
        }
    }


    function processCampaigns() {
        // Group logs by subject to mimic "Campaigns"
        const groups: Record<string, any> = {};
        
        rawLogs.forEach(log => {
            const subject = log.subject || '(No Subject)';
            if (!groups[subject]) {
                groups[subject] = {
                    id: subject, // simple ID
                    name: subject,
                    recipients: 0,
                    sentCount: 0,
                    failedCount: 0,
                    timestamp: log.timestamp,
                    firstTimestamp: log.timestamp, // Track start time
                    status: 'Pending'
                };
            }
            groups[subject].recipients++;
            const status = log.status ? log.status.toLowerCase() : '';
            if (status === 'sent') groups[subject].sentCount++;
            else if (status === 'failed' || status === 'error') groups[subject].failedCount++;
            
            // Keep latest timestamp
            if (new Date(log.timestamp) > new Date(groups[subject].timestamp)) {
                groups[subject].timestamp = log.timestamp;
            }
            // Keep earliest timestamp
            if (new Date(log.timestamp) < new Date(groups[subject].firstTimestamp)) {
                groups[subject].firstTimestamp = log.timestamp;
            }
        });

        campaigns = Object.values(groups).map(g => {
            // Determine overall status
            let status = 'sent';
            
            // 1. Reliable: Check if this campaign matches the currently running batch job
            const isBatchActive = activeBatchSubject && g.name === activeBatchSubject;
            
            if (isBatchActive) {
                status = 'processing';
            } else {
                // 2. Adaptive Heuristic: Guess based on recent activity vs average speed
                const lastActivity = new Date(g.timestamp).getTime();
                const firstActivity = new Date(g.firstTimestamp).getTime();
                const timeSinceLast = Date.now() - lastActivity;
                const duration = lastActivity - firstActivity;
                const count = g.recipients;

                // Calculate average gap between emails (min 1s to avoid divide by zero issues)
                const avgGap = count > 1 ? duration / (count - 1) : 0;
                
                // Threshold: Wait at least 2.5x the average gap, or minimum 30 seconds
                // This handles fast bursts (gap~0 -> wait 30s) and slow trickles (gap 60s -> wait 150s)
                const completionThreshold = Math.max(avgGap * 2.5, 30000);

                if (timeSinceLast < completionThreshold) {
                    status = 'processing';
                }
                else if (g.failedCount > 0 && g.sentCount === 0) status = 'failed';
                // Fallback for weird states, though usually covered by above
                else if (g.recipients > g.sentCount + g.failedCount) status = 'processing';
                else if (g.sentCount > 0) status = 'sent';
            }

            return {
                ...g,
                status,
                openRate: '-' // Placeholder as text
            };
        }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }

    onMount(() => {
        fetchReports();
    });

    onDestroy(() => {
        if (refreshInterval) clearInterval(refreshInterval);
    });

    function toggleAutoRefresh() {
        autoRefresh = !autoRefresh;
        if (autoRefresh) {
            refreshInterval = setInterval(fetchReports, 5000);
        } else {
            clearInterval(refreshInterval);
        }
    }

    async function clearLogs() {
        if (!confirm('Are you sure you want to clear all history?')) return;
        try {
            const response = await fetch('/report/clear', { method: 'POST' });
            if (response.ok) fetchReports();
        } catch(e) { alert('Error clearing logs'); }
    }

    // Filter & Pagination
    $: filteredCampaigns = campaigns.filter(c => {
        const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'All Status' || 
                              (statusFilter === 'Sent' && c.status === 'sent') ||
                              (statusFilter === 'Failed' && c.status === 'failed') ||
                              (statusFilter === 'Pending' && c.status === 'processing');
        return matchesSearch && matchesStatus;
    });

    $: totalPages = Math.ceil(filteredCampaigns.length / itemsPerPage);
    $: paginatedCampaigns = filteredCampaigns.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    function nextPage() { if (currentPage < totalPages) currentPage++; }
    function prevPage() { if (currentPage > 1) currentPage--; }

    let showStatusDropdown = false;
</script>

<div class="max-w-7xl mx-auto pt-4 relative">
    <!-- Header -->
    <div class="mb-8 flex justify-between items-end">
        <div>
            <h1 class="text-2xl font-bold text-white">Campaigns</h1>
            <p class="text-gray-400 mt-1">View and manage your email campaigns</p>
        </div>
        <div class="flex gap-2">
             <button onclick={fetchReports} class="p-2 text-gray-400 hover:text-white transition-colors" title="Refresh">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
            </button>
            <button onclick={clearLogs} class="p-2 text-red-500 hover:text-red-400 transition-colors" title="Clear All Logs">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
            </button>
        </div>
    </div>

    <!-- Controls -->
    <div class="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <!-- Search -->
        <div class="relative w-full md:w-96">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg class="h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd" />
                </svg>
            </div>
            <input 
                type="text" 
                bind:value={searchQuery}
                placeholder="Search campaigns..." 
                class="bg-[#151921] border border-gray-800 text-gray-200 text-sm rounded-lg focus:ring-green-500 focus:border-green-500 block w-full pl-10 p-2.5 placeholder-gray-500"
            >
        </div>

        <!-- Filter -->
        <div class="relative">
            <button 
                onclick={() => showStatusDropdown = !showStatusDropdown}
                class="text-gray-300 bg-[#151921] border border-gray-800 focus:ring-1 focus:ring-gray-700 font-medium rounded-lg text-sm px-4 py-2.5 text-center inline-flex items-center"
            >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                {statusFilter}
                <svg class="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
            </button>

            {#if showStatusDropdown}
                <div class="z-10 absolute right-0 mt-2 w-44 bg-[#1c232e] rounded divide-y divide-gray-700 shadow-xl border border-gray-700">
                    <ul class="py-1 text-sm text-gray-300">
                        {#each ['All Status', 'Sent', 'Pending', 'Failed'] as status}
                            <li>
                                <button 
                                    onclick={() => { statusFilter = status; showStatusDropdown = false; }}
                                    class="block py-2 px-4 hover:bg-gray-700 w-full text-left {statusFilter === status ? 'text-green-500' : ''}"
                                >
                                    {#if statusFilter === status}✓ {/if} {status}
                                </button>
                            </li>
                        {/each}
                    </ul>
                </div>
            {/if}
        </div>
    </div>

    <!-- Table -->
    <div class="bg-[#151921] rounded-xl border border-gray-800 overflow-hidden">
        <div class="overflow-x-auto">
            <table class="w-full text-sm text-left text-gray-400">
                <thead class="text-xs text-gray-500 uppercase bg-[#151921] border-b border-gray-800">
                    <tr>
                        <th scope="col" class="px-6 py-4">Campaign</th>
                        <th scope="col" class="px-6 py-4">Recipients</th>
                        <th scope="col" class="px-6 py-4">Status</th>
                        <th scope="col" class="px-6 py-4">Sent At</th>
                        <th scope="col" class="px-6 py-4">Open Rate</th>
                        <th scope="col" class="px-6 py-4 text-right"></th>
                    </tr>
                </thead>
                <tbody>
                    {#if loading}
                         <tr><td colspan="6" class="px-6 py-8 text-center">Loading...</td></tr>
                    {:else if paginatedCampaigns.length > 0}
                        {#each paginatedCampaigns as campaign}
                            <tr class="bg-[#151921] border-b border-gray-800 hover:bg-[#1c2029] transition-colors">
                                <td class="px-6 py-4 font-medium text-white flex items-center gap-3">
                                    <div class="p-2 bg-[#1c232e] rounded text-green-500">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                    {campaign.name}
                                </td>
                                <td class="px-6 py-4">
                                    {campaign.recipients.toLocaleString()}
                                </td>
                                <td class="px-6 py-4">
                                    <span class="px-2 py-1 rounded-full text-xs font-bold
                                        {campaign.status === 'sent' ? 'bg-green-500/20 text-green-500' : 
                                         campaign.status === 'failed' ? 'bg-red-500/20 text-red-500' : 'bg-yellow-500/20 text-yellow-500'}">
                                        ● {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                                    </span>
                                </td>
                                <td class="px-6 py-4">
                                    {new Date(campaign.timestamp).toLocaleString()}
                                </td>
                                <td class="px-6 py-4 font-bold text-gray-300">
                                    {campaign.openRate}
                                </td>
                                <td class="px-6 py-4 text-right">
                                    <button class="text-gray-500 hover:text-white">
                                        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z" />
                                        </svg>
                                    </button>
                                </td>
                            </tr>
                        {/each}
                    {:else}
                         <tr><td colspan="6" class="px-6 py-8 text-center italic">No campaigns found</td></tr>
                    {/if}
                </tbody>
            </table>
        </div>
        
        <!-- Pagination -->
        <div class="px-6 py-4 border-t border-gray-800 flex items-center justify-between">
            <span class="text-sm text-gray-500">
                Showing <span class="text-white font-medium">{paginatedCampaigns.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span> to <span class="text-white font-medium">{Math.min(currentPage * itemsPerPage, filteredCampaigns.length)}</span> of <span class="text-white font-medium">{filteredCampaigns.length}</span> campaigns
            </span>
            <div class="inline-flex mt-2 xs:mt-0 gap-2">
                <button 
                    onclick={prevPage}
                    disabled={currentPage === 1}
                    class="px-3 py-1 text-sm font-medium text-white bg-[#1c232e] border border-gray-700 rounded-lg hover:bg-gray-700 disabled:opacity-50"
                >
                    &lt;
                </button>
                {#each Array(totalPages) as _, i}
                    <button 
                         onclick={() => currentPage = i + 1}
                         class="px-3 py-1 text-sm font-medium border rounded-lg {currentPage === i + 1 ? 'bg-green-500 text-black border-green-500' : 'text-white bg-[#1c232e] border-gray-700 hover:bg-gray-700'}"
                    >
                        {i + 1}
                    </button>
                {/each}
                <button 
                    onclick={nextPage}
                    disabled={currentPage === totalPages}
                    class="px-3 py-1 text-sm font-medium text-white bg-[#1c232e] border border-gray-700 rounded-lg hover:bg-gray-700 disabled:opacity-50"
                >
                     &gt;
                </button>
            </div>
        </div>
    </div>
</div>
