<script lang="ts">
    import { onMount, onDestroy } from 'svelte';
    import 'quill/dist/quill.snow.css';
    import { slide } from 'svelte/transition';

    let quill: any;
    let editorContainer: any;
    let loading = false;
    let successMessage = '';
    let errorMessage = '';

    // Form Data
    let subject = '';
    let excelFile: File | null = null;
    let htmlTemplate: File | null = null;
    let delay = 2;
    
    // Config Selection
    let configs: any[] = [];
    let selectedConfigId = '';
    
    // Batch Processing
    let useBatch = false;
    let batchSize = 20;
    let batchDelay = 60;
    let emailDelay = 45;

    // Scheduling
    let scheduleEmail = false;
    let scheduledTime = '';
    let notifyEmail = '';
    let notifyBrowser = false;

    // UI States
    let showOptions = false;
    let manualEmails = ''; 
    let fileInput: HTMLInputElement;
    let templateInput: HTMLInputElement;

    async function fetchConfigs() {
        try {
            const response = await fetch('/config/smtp');
            const result = await response.json();
            if (result.success) {
                configs = result.userConfigs || [];
                // Select default if exists
                const def = configs.find(c => c.isDefault);
                if (def && !selectedConfigId) selectedConfigId = def.id;
            }
        } catch (e) { console.error('Error loading configs', e); }
    }

    onMount(async () => {
        await fetchConfigs();

        const { default: Quill } = await import('quill');

        quill = new Quill(editorContainer, {
            theme: 'snow',
            placeholder: 'Write your email content here...',
            modules: {
                toolbar: [
                    [{ 'header': [false, 1, 2, 3] }],
                    ['bold', 'italic', 'underline', 'strike'],
                    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                    [{ 'align': [] }],
                    ['link', 'image'],
                    ['clean']
                ]
            }
        });
    });

    async function sendEmails() {
        if (!selectedConfigId) {
            errorMessage = 'Please select an SMTP configuration in options';
            return;
        }
        if (!subject) {
            errorMessage = 'Subject is required';
            return;
        }
        if (!excelFile && !manualEmails) {
             // For now, if no excel file, we can't send unless we patch backend. 
             // But to keep "functionality same" implies we rely on excel file.
             // I'll assume for this UI update we just enforce Excel file.
            errorMessage = 'Please upload a contacts file';
            return;
        }

        const htmlContent = quill.root.innerHTML;
        if (!htmlTemplate && (!htmlContent || htmlContent === '<p><br></p>')) {
             errorMessage = 'Email content is required';
             return;
        }

        loading = true;
        errorMessage = '';
        successMessage = '';

        const formData = new FormData();
        const config = configs.find(c => c.id === selectedConfigId);

        // Add config
        formData.set('configId', selectedConfigId);
        formData.set('smtpHost', config.host);
        formData.set('smtpPort', String(config.port));
        formData.set('smtpSecure', config.secure ? 'on' : 'off');
        formData.set('smtpUser', config.user);
        formData.set('smtpPass', config.pass);

        formData.set('fromEmail', config.fromEmail);
        formData.set('fromName', config.fromName || '');

        formData.set('subject', subject);
        formData.set('htmlContent', htmlContent);
        formData.set('delay', String(delay));
        formData.set('useBatch', useBatch ? 'on' : 'off');
        
        if (useBatch) {
            formData.set('batchSize', String(batchSize));
            formData.set('batchDelay', String(batchDelay));
            formData.set('emailDelay', String(emailDelay));
        }

        if (scheduleEmail) {
            if (!scheduledTime) {
                errorMessage = 'Please select a schedule time';
                loading = false;
                return;
            }
            formData.set('scheduleEmail', 'on');
            formData.set('scheduledTime', new Date(scheduledTime).toISOString());
            if (notifyEmail) formData.set('notifyEmail', notifyEmail);
            if (notifyBrowser) formData.set('notifyBrowser', 'on');
        }

        if (excelFile) {
            formData.set('excelFile', excelFile);
        }
        
        if (htmlTemplate) formData.set('htmlTemplate', htmlTemplate);

        try {
            const response = await fetch('/send', {
                method: 'POST',
                body: formData
            });
            const result = await response.json();
            
            if (result.success) {
                successMessage = result.message || 'Operation successful!';
            } else {
                errorMessage = result.message || 'Sending failed';
            }
        } catch (e) {
            errorMessage = 'Network error occurred';
        } finally {
            loading = false;
        }
    }

    function triggerFileUpload() {
        fileInput.click();
    }
</script>

<div class="max-w-4xl mx-auto pt-4">
    <div class="mb-8">
        <h1 class="text-2xl font-bold text-white">Compose Email</h1>
        <p class="text-gray-400 mt-1">Create and send your email campaign</p>
    </div>

    <!-- Main Compose Card -->
    <div class="bg-[#151921] rounded-xl border border-gray-800 overflow-hidden relative shadow-xl">
        
        <!-- To Field -->
        <div class="px-6 py-4 border-b border-gray-800 flex items-center gap-4">
            <label for="to-field" class="text-gray-400 w-16 text-sm font-medium">To:</label>
            <div class="flex-1">
                 {#if excelFile}
                    <div class="inline-flex items-center gap-2 bg-green-500/10 text-green-500 px-3 py-1 rounded-full text-sm border border-green-500/20">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {excelFile.name}
                        <button onclick={() => excelFile = null} class="hover:text-green-300 ml-1">×</button>
                    </div>
                {:else}
                    <input 
                        type="text" 
                        placeholder="Upload contacts file via 'Attach Files' button below" 
                        readonly
                        class="w-full bg-transparent border-none text-gray-300 placeholder-gray-600 focus:ring-0 text-sm cursor-pointer"
                        onclick={triggerFileUpload}
                    />
                {/if}
            </div>
        </div>

        <!-- Subject Field -->
        <div class="px-6 py-4 border-b border-gray-800 flex items-center gap-4">
            <label for="subject-field" class="text-gray-400 w-16 text-sm font-medium">Subject:</label>
            <input 
                id="subject-field"
                type="text" 
                bind:value={subject}
                placeholder="Enter email subject" 
                class="flex-1 bg-transparent border-none text-gray-200 placeholder-gray-600 focus:ring-0 text-sm"
            />
        </div>

        <!-- Editor Toolbar Wrapper (Quill inserts its own toolbar, we style it globally) -->
        <div class="bg-[#151921]">
            <!-- Quill editor container -->
            <div bind:this={editorContainer} class="text-gray-300 min-h-[400px]"></div>
        </div>

        <!-- Footer Actions -->
        <div class="p-4 border-t border-gray-800 flex justify-between items-center bg-[#151921]">
            <div class="flex gap-3">
                <button 
                    onclick={triggerFileUpload}
                    class="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white transition-colors text-sm font-medium"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                    </svg>
                    Attach Files
                </button>

                <button 
                    onclick={() => showOptions = !showOptions}
                    class="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white transition-colors text-sm font-medium {showOptions ? 'bg-gray-800 text-white' : ''}"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                         <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Options
                </button>
            </div>

            <button 
                onclick={sendEmails}
                disabled={loading}
                class="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-black font-bold py-2 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {#if loading}
                    <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending...
                {:else}
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                    Send Email
                {/if}
            </button>
        </div>

        <!-- Hidden Global Inputs -->
        <input 
            bind:this={fileInput}
            type="file" 
            accept=".xlsx,.xls"
            onchange={(e) => excelFile = (e.target as HTMLInputElement).files?.[0]}
            class="hidden"
        >
        <input 
            bind:this={templateInput}
            type="file" 
            accept=".html"
            onchange={(e) => htmlTemplate = (e.target as HTMLInputElement).files?.[0]}
            class="hidden"
        >
    </div>

    <!-- Collapsible Advanced Options -->
    {#if showOptions}
        <div transition:slide class="mt-4 bg-[#151921] rounded-xl border border-gray-800 p-6">
            <h3 class="text-white font-bold mb-4">Configuration & Options</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                     <label for="smtp_config" class="block text-sm font-medium text-gray-400 mb-2">SMTP Config</label>
                     <select id="smtp_config" bind:value={selectedConfigId} class="w-full bg-[#0c0e12] border border-gray-700 text-gray-300 rounded-md py-2 px-3 focus:ring-green-500 focus:border-green-500">
                         {#each configs as config}
                            <option value={config.id}>{config.name} ({config.fromEmail})</option>
                         {/each}
                     </select>
                 </div>
                 
                 <div>
                     <label for="html_template_btn" class="block text-sm font-medium text-gray-400 mb-2">HTML Template</label>
                     <div class="flex items-center gap-2">
                        <button id="html_template_btn" onclick={() => templateInput.click()} class="bg-[#0c0e12] border border-gray-700 text-gray-300 px-4 py-2 rounded text-sm hover:border-gray-500 w-full text-left">
                            {htmlTemplate ? htmlTemplate.name : 'Upload HTML Template (Optional)'}
                        </button>
                         {#if htmlTemplate}
                            <button onclick={() => htmlTemplate = null} class="text-red-400 hover:text-red-300">×</button>
                        {/if}
                     </div>
                 </div>

                 <div class="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-gray-800 pt-4">
                     <div>
                        <div class="flex items-center mb-2">
                            <input type="checkbox" id="useBatch" bind:checked={useBatch} class="h-4 w-4 text-green-600 bg-[#0c0e12] border-gray-700 rounded focus:ring-green-500">
                            <label for="useBatch" class="ml-2 text-sm font-bold text-gray-300">Batch Processing</label>
                        </div>
                        {#if useBatch}
                            <div class="space-y-2 pl-6">
                                <input type="number" placeholder="Batch Size" bind:value={batchSize} class="w-full bg-[#0c0e12] border border-gray-700 text-gray-300 text-xs rounded p-1">
                                <input type="number" placeholder="Batch Delay (min)" bind:value={batchDelay} class="w-full bg-[#0c0e12] border border-gray-700 text-gray-300 text-xs rounded p-1">
                            </div>
                        {/if}
                     </div>

                     <div>
                         <label for="email_delay" class="block text-sm font-medium text-gray-400 mb-2">Delay (secs)</label>
                         <input id="email_delay" type="number" bind:value={delay} min="1" class="w-full bg-[#0c0e12] border border-gray-700 text-gray-300 rounded p-2">
                     </div>

                     <div>
                        <div class="flex items-center mb-2">
                            <input type="checkbox" id="scheduleEmail" bind:checked={scheduleEmail} class="h-4 w-4 text-green-600 bg-[#0c0e12] border-gray-700 rounded focus:ring-green-500">
                            <label for="scheduleEmail" class="ml-2 text-sm font-bold text-gray-300">Schedule</label>
                        </div>
                        {#if scheduleEmail}
                             <input type="datetime-local" bind:value={scheduledTime} class="w-full bg-[#0c0e12] border border-gray-700 text-gray-300 text-xs rounded p-1 pl-6">
                        {/if}
                     </div>
                 </div>
            </div>
        </div>
    {/if}

    {#if errorMessage}
        <div class="mt-4 bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-lg">
            {errorMessage}
        </div>
    {/if}
    {#if successMessage}
        <div class="mt-4 bg-green-500/10 border border-green-500/50 text-green-500 p-4 rounded-lg">
            {successMessage}
        </div>
    {/if}

</div>

<style>
    :global(.ql-toolbar) {
        border-color: #1f2937 !important; /* gray-800 */
        background-color: #151921;
        color: #9ca3af;
        border-top-left-radius: 0.75rem;
        border-top-right-radius: 0.75rem;
        border-bottom: 1px solid #1f2937 !important;
    }
    :global(.ql-container) {
        border: none !important;
        font-family: inherit;
        font-size: 1rem;
        color: #d1d5db; /* gray-300 */
        background-color: #151921;
        min-height: 300px;
    }
    :global(.ql-editor) {
        min-height: 300px;
    }
    :global(.ql-stroke) {
        stroke: #9ca3af !important;
    }
    :global(.ql-fill) {
        fill: #9ca3af !important;
    }
    :global(.ql-picker) {
        color: #9ca3af !important;
    }
</style>
