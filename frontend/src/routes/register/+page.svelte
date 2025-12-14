<script lang="ts">
    import { auth } from '$lib/stores/auth';
    import { goto } from '$app/navigation';

    let name = '';
    let email = '';
    let password = '';
    let error = '';

    $: loading = $auth.loading;

    async function handleRegister(event: Event) {
        event.preventDefault();
        error = '';

        try {
            const result = await auth.register(name, email, password);
            if (result.success) {
                // Determine next step based on backend behavior
                // If backend logs in automatically, checkAuth() would detect it.
                // If backend requires login after register, redirect to login.
                // Let's assume auto-login checks might work if cookie set, 
                // but usually register endpoint might not set session cookie unless specified.
                // For safety and better UX flow:
                await auth.login(email, password);
                goto('/');
            }
        } catch (err: any) {
             console.error(err);
            error = err.message || 'Registration failed. Please try again.';
        }
    }
</script>

<div class="min-h-screen flex w-full bg-[#0a0a0a] text-white font-sans selection:bg-green-500/30">
    <!-- Left Side - Hero Section -->
    <div class="hidden lg:flex w-1/2 flex-col justify-between p-12 relative overflow-hidden bg-[#050505] border-r border-white/5">
        
        <!-- Logo -->
        <div class="flex items-center gap-2 z-10">
            <div class="flex items-center justify-center p-1.5 bg-green-500 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-black transform -rotate-45 translate-x-0.5 translate-y-0.5"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
            </div>
            <span class="text-xl font-bold tracking-wide">MailForge</span>
        </div>

        <!-- Hero Content -->
        <div class="z-10 max-w-xl">
            <h1 class="text-5xl font-bold leading-tight mb-6">
                Powerful Email
                <br />
                <span class="text-green-500">Marketing Made Simple</span>
            </h1>
            <p class="text-gray-400 text-lg mb-12 leading-relaxed">
                Send bulk emails, manage campaigns, and track performance with our intuitive email marketing platform.
            </p>

            <!-- Stats -->
            <div class="flex gap-12">
                <div>
                    <div class="text-3xl font-bold text-green-500 mb-1">10M+</div>
                    <div class="text-sm text-gray-400 font-medium">Emails Sent</div>
                </div>
                <div>
                    <div class="text-3xl font-bold text-green-500 mb-1">99.9%</div>
                    <div class="text-sm text-gray-400 font-medium">Uptime</div>
                </div>
                <div>
                    <div class="text-3xl font-bold text-green-500 mb-1">50K+</div>
                    <div class="text-sm text-gray-400 font-medium">Users</div>
                </div>
            </div>
        </div>

        <!-- Footer -->
        <div class="z-10 text-sm text-gray-500">
            &copy; 2024 MailForge. All rights reserved.
        </div>

        <!-- Background Elements/Glow -->
        <div class="absolute top-0 right-0 w-[500px] h-[500px] bg-green-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
        <div class="absolute bottom-0 left-0 w-[500px] h-[500px] bg-green-500/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>
    </div>

    <!-- Right Side - Form Section -->
    <div class="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 relative"> 
        <div class="w-full max-w-md space-y-8">
            <div class="lg:hidden flex items-center gap-2 mb-8">
                <div class="flex items-center justify-center p-1.5 bg-green-500 rounded-lg">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-black transform -rotate-45 translate-x-0.5 translate-y-0.5"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                </div>
                <span class="text-xl font-bold text-white tracking-wide">MailForge</span>
            </div>

            <div>
                <h2 class="text-3xl font-bold text-white mb-2">Create an account</h2>
                <p class="text-gray-400">Start your email marketing journey today</p>
            </div>

            {#if error}
                <div class="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-lg text-sm" role="alert">
                    {error}
                </div>
            {/if}

            <form onsubmit={handleRegister} class="space-y-5">
                <!-- Full Name -->
                <div class="space-y-1.5">
                    <label for="name" class="block text-sm font-medium text-gray-300">
                        Full Name
                    </label>
                    <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                        </div>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            bind:value={name}
                            required
                            class="block w-full pl-10 pr-3 py-2.5 bg-[#121214] border border-[#27272a] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500 transition-colors sm:text-sm"
                            placeholder="John Doe"
                        />
                    </div>
                </div>

                <!-- Email -->
                <div class="space-y-1.5">
                    <label for="email" class="block text-sm font-medium text-gray-300">
                        Email
                    </label>
                    <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                        </div>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            bind:value={email}
                            required
                            class="block w-full pl-10 pr-3 py-2.5 bg-[#121214] border border-[#27272a] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500 transition-colors sm:text-sm"
                            placeholder="name@example.com"
                        />
                    </div>
                </div>

                <!-- Password -->
                <div class="space-y-1.5">
                    <label for="password" class="block text-sm font-medium text-gray-300">
                        Password
                    </label>
                    <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                        </div>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            bind:value={password}
                            required
                            class="block w-full pl-10 pr-3 py-2.5 bg-[#121214] border border-[#27272a] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500 transition-colors sm:text-sm"
                            placeholder="••••••••"
                        />
                    </div>
                </div>

                <div class="pt-2">
                    <button
                        type="submit"
                        disabled={loading}
                        class="group relative w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-lg text-sm font-semibold text-[#0a0a0a] bg-green-500 hover:bg-green-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                         {#if loading}
                            <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Creating account
                        {:else}
                            Create account
                            <svg xmlns="http://www.w3.org/2000/svg" class="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                        {/if}
                    </button>
                </div>
            </form>

             <p class="text-center text-sm text-gray-500">
                Already have an account?
                <a href="/login" class="font-medium text-green-500 hover:text-green-400 transition-colors">
                    Sign in
                </a>
            </p>
        </div>
        
        <!-- Background Glow for Mobile -->
        <div class="lg:hidden absolute top-0 right-0 w-[300px] h-[300px] bg-green-500/5 rounded-full blur-3xl -translate-y-1/3 translate-x-1/2 pointer-events-none"></div>
    </div>
</div>
