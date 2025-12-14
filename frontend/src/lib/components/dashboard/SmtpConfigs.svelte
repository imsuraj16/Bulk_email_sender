<script lang="ts">
    import { onMount } from 'svelte';

    let configs: any[] = [];
    let loading = true;
    let error = '';
    let showForm = false;
    let editingConfig: any = null;

    let formData = {
        name: '',
        host: '',
        port: 587,
        secure: false,
        user: '',
        pass: '',
        fromEmail: '',
        fromName: '',
        isDefault: false
    };

    async function fetchConfigs() {
        try {
            loading = true;
            const response = await fetch('/config/smtp');
            const result = await response.json();
            if (result.success) {
                configs = result.userConfigs || [];
            } else {
                error = 'Failed to load configurations';
            }
        } catch (e) {
            error = 'Network error';
        } finally {
            loading = false;
        }
    }

    onMount(fetchConfigs);

    function resetForm() {
        formData = {
            name: '',
            host: '',
            port: 587,
            secure: false,
            user: '',
            pass: '',
            fromEmail: '',
            fromName: '',
            isDefault: false
        };
        editingConfig = null;
        showForm = false;
    }

    function editConfig(config: any) {
        editingConfig = config;
        formData = { ...config, pass: '' }; // Don't show password
        showForm = true;
    }

    async function saveConfig() {
        try {
            const url = editingConfig ? `/config/smtp/${editingConfig.id}` : '/config/smtp';
            const method = editingConfig ? 'PUT' : 'POST';
            
            // If editing and password is empty, remove it so it's not updated to empty
            const bodyData = { ...formData } as any;
            if (editingConfig && !bodyData.pass) {
                delete bodyData.pass;
            }

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bodyData)
            });

            const result = await response.json();
            if (result.success) {
                await fetchConfigs();
                resetForm();
            } else {
                alert(result.message || 'Failed to save configuration');
            }
        } catch (e) {
            alert('Network error during save');
        }
    }

    async function deleteConfig(id: string) {
        if (!confirm('Are you sure you want to delete this configuration?')) return;
        
        try {
            const response = await fetch(`/config/smtp/${id}`, { method: 'DELETE' });
            if (response.ok) {
                await fetchConfigs();
            } else {
                alert('Failed to delete configuration');
            }
        } catch (e) {
            alert('Network error');
        }
    }
</script>

<div>
    <div class="mb-6 flex justify-between items-center">
        <h5 class="font-bold text-white text-lg">My SMTP Configurations</h5>
        <button
            onclick={() => { resetForm(); showForm = true; }}
            class="bg-green-500 hover:bg-green-600 text-black text-sm font-bold py-2 px-4 rounded transition-colors flex items-center"
        >
            <span class="mr-2 text-lg">+</span> Add New
        </button>
    </div>
    
    <div>
        {#if showForm}
            <div class="mb-8 bg-[#161b22] p-6 rounded-lg border border-gray-800">
                <div class="flex justify-between items-center mb-6">
                    <h6 class="font-bold text-lg text-white">{editingConfig ? 'Edit Configuration' : 'New Configuration'}</h6>
                    <button onclick={resetForm} class="text-gray-400 hover:text-white transition-colors">✕</button>
                </div>
                
                <form onsubmit={(e) => { e.preventDefault(); saveConfig(); }} class="space-y-4">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label for="conf_name" class="block text-sm font-medium text-gray-400 mb-1">Config Name *</label>
                            <input id="conf_name" type="text" bind:value={formData.name} required class="w-full bg-[#0c0e12] border border-gray-700 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-green-500" placeholder="e.g. My Gmail">
                        </div>
                        <div>
                            <label for="conf_host" class="block text-sm font-medium text-gray-400 mb-1">SMTP Host *</label>
                            <input id="conf_host" type="text" bind:value={formData.host} required class="w-full bg-[#0c0e12] border border-gray-700 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-green-500" placeholder="smtp.gmail.com">
                        </div>
                        <div>
                            <label for="conf_port" class="block text-sm font-medium text-gray-400 mb-1">Port *</label>
                            <input id="conf_port" type="number" bind:value={formData.port} required class="w-full bg-[#0c0e12] border border-gray-700 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-green-500">
                        </div>
                        <div class="flex items-center mt-7">
                            <input type="checkbox" id="secure" bind:checked={formData.secure} class="h-4 w-4 text-green-500 focus:ring-green-500 border-gray-700 rounded bg-[#0c0e12]">
                            <label for="secure" class="ml-2 block text-sm text-gray-300">Use TLS/SSL</label>
                        </div>
                        <div>
                            <label for="conf_user" class="block text-sm font-medium text-gray-400 mb-1">Username *</label>
                            <input id="conf_user" type="text" bind:value={formData.user} required class="w-full bg-[#0c0e12] border border-gray-700 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-green-500">
                        </div>
                        <div>
                            <label for="conf_pass" class="block text-sm font-medium text-gray-400 mb-1">Password</label>
                            <input id="conf_pass" type="password" bind:value={formData.pass} placeholder={editingConfig ? "Leave blank to keep current" : ""} class="w-full bg-[#0c0e12] border border-gray-700 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-green-500">
                        </div>
                        <div>
                            <label for="conf_fromEmail" class="block text-sm font-medium text-gray-400 mb-1">From Email *</label>
                            <input id="conf_fromEmail" type="email" bind:value={formData.fromEmail} required class="w-full bg-[#0c0e12] border border-gray-700 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-green-500">
                        </div>
                        <div>
                            <label for="conf_fromName" class="block text-sm font-medium text-gray-400 mb-1">From Name</label>
                            <input id="conf_fromName" type="text" bind:value={formData.fromName} class="w-full bg-[#0c0e12] border border-gray-700 text-white rounded-lg py-2 px-3 focus:outline-none focus:border-green-500">
                        </div>
                    </div>
                    
                    <div class="flex items-center pt-2">
                        <input type="checkbox" id="isDefault" bind:checked={formData.isDefault} class="h-4 w-4 text-green-500 focus:ring-green-500 border-gray-700 rounded bg-[#0c0e12]">
                        <label for="isDefault" class="ml-2 block text-sm text-gray-300">Set as default configuration</label>
                    </div>

                    <div class="flex space-x-3 pt-6">
                        <button type="submit" class="bg-green-500 hover:bg-green-600 text-black font-bold py-2 px-6 rounded-lg transition-colors shadow-lg shadow-green-900/20">
                            Save Configuration
                        </button>
                        <button type="button" onclick={resetForm} class="bg-[#1f2937] hover:bg-[#374151] text-gray-300 font-semibold py-2 px-6 rounded-lg border border-gray-700 transition-colors">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        {/if}

        {#if loading}
            <div class="text-center py-12 text-gray-400 flex flex-col items-center">
                <svg class="animate-spin h-8 w-8 text-green-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Loading configurations...
            </div>
        {:else if error}
            <div class="text-center py-8 text-red-500 bg-red-900/10 border border-red-900/20 rounded-lg">{error}</div>
        {:else if configs.length === 0}
            <div class="text-center py-12 text-gray-500 border-2 border-dashed border-gray-800 rounded-lg">
                <p class="mb-4">No configurations found.</p>
                <button
                    onclick={() => { resetForm(); showForm = true; }}
                    class="text-green-500 hover:text-green-400 font-semibold"
                >
                    Create one to get started!
                </button>
            </div>
        {:else}
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {#each configs as config}
                    <div class="bg-[#161b22] border rounded-lg p-5 hover:border-gray-600 transition-all relative group {config.isDefault ? 'border-green-500 ring-1 ring-green-500/20 shadow-lg shadow-green-900/10' : 'border-gray-800'}">
                        {#if config.isDefault}
                            <span class="absolute top-0 right-0 bg-green-500 text-black text-xs px-2 py-1 rounded-bl-lg font-bold">Default</span>
                        {/if}
                        <h6 class="font-bold text-lg mb-3 text-white truncate pr-16">{config.name}</h6>
                        <div class="text-sm text-gray-400 space-y-2 mb-6">
                            <div class="flex items-center gap-2">
                                <span class="bg-[#0c0e12] p-1 rounded text-gray-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" /></svg>
                                </span>
                                <span class="truncate">{config.host}:{config.port}</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <span class="bg-[#0c0e12] p-1 rounded text-gray-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                </span>
                                <span class="truncate">{config.user}</span>
                            </div>
                        </div>
                        <div class="flex space-x-2 pt-2 border-t border-gray-800 mt-2">
                            <button
                                onclick={() => editConfig(config)}
                                class="flex-1 bg-[#0c0e12] hover:bg-[#1f2937] text-gray-300 text-sm font-semibold py-2 px-3 rounded transition-colors border border-gray-800 hover:border-gray-700"
                            >
                                Edit
                            </button>
                            <button
                                onclick={() => deleteConfig(config.id)}
                                class="bg-red-900/20 hover:bg-red-900/40 text-red-500 text-sm font-semibold py-2 px-3 rounded transition-colors border border-red-900/30"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                {/each}
            </div>
        {/if}
    </div>
</div>
