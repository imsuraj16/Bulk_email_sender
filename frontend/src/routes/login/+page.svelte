<script lang="ts">
    import { auth } from '$lib/stores/auth';
    import { goto } from '$app/navigation';

    let email = '';
    let password = '';
    let error = '';

    $: loading = $auth.loading;

    async function handleLogin(event: Event) {
        event.preventDefault();
        error = '';

        try {
            await auth.login(email, password);
            goto('/');
        } catch (err: any) {
            console.error(err);
            error = err.message || 'Login failed. Please check your credentials.';
        }
    }
</script>

<div class="min-h-screen w-full flex bg-[#0d0e12] text-white font-sans overflow-hidden">
    <!-- Left Section (Marketing) -->
    <div class="hidden lg:flex flex-col justify-between w-1/2 p-12 lg:p-16 relative bg-[#0d0e12]">
		<!-- Background Glow Effect for Left Side -->
		<div class="absolute top-[-20%] left-[-20%] w-[600px] h-[600px] bg-green-500/10 blur-[120px] rounded-full pointer-events-none"></div>

        <!-- Branding -->
        <div class="relative z-10 flex items-center gap-3">
             <div class="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(34,197,94,0.4)]">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-black transform -rotate-12"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
            </div>
            <span class="text-2xl font-bold tracking-wide">MailForge</span>
        </div>

        <!-- Hero Text -->
        <div class="relative z-10 max-w-lg mb-12">
            <h1 class="text-5xl font-bold leading-tight mb-6">
                Powerful Email <br/>
                <span class="text-green-500">Marketing Made Simple</span>
            </h1>
            <p class="text-gray-400 text-lg leading-relaxed mb-8">
                Send bulk emails, manage campaigns, and track performance with our intuitive email marketing platform.
            </p>
            
            <!-- Statistics -->
            <div class="grid grid-cols-3 gap-8">
                <div>
                    <h3 class="text-2xl font-bold text-green-500">10M+</h3>
                    <p class="text-gray-500 text-sm mt-1">Emails Sent</p>
                </div>
                <div>
                    <h3 class="text-2xl font-bold text-green-500">99.9%</h3>
                    <p class="text-gray-500 text-sm mt-1">Uptime</p>
                </div>
                <div>
                    <h3 class="text-2xl font-bold text-green-500">50K+</h3>
                    <p class="text-gray-500 text-sm mt-1">Users</p>
                </div>
            </div>
        </div>

        <!-- Footer -->
        <div class="relative z-10 text-gray-500 text-sm">
            © 2024 MailForge. All rights reserved.
        </div>
    </div>

    <!-- Right Section (Login Form) -->
    <div class="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative bg-[#0a0b0f]">
		<!-- Subtle Glow for Right Side -->
		<div class="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-green-500/5 blur-[100px] rounded-full pointer-events-none"></div>

        <div class="w-full max-w-md space-y-8 relative z-10">
            <div class="text-left mb-10">
                <h2 class="text-3xl font-bold text-white mb-2">Welcome back</h2>
                <p class="text-gray-400">Enter your credentials to access your account</p>
            </div>

            {#if error}
                <div class="bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-3 rounded-lg text-sm flex items-start gap-3" role="alert">
					<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mt-0.5"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                    <span>{error}</span>
                </div>
            {/if}

            <form onsubmit={handleLogin} class="space-y-6">
                <!-- Email Input -->
                <div class="space-y-2">
                    <label for="email" class="block text-sm font-medium text-gray-300">Email</label>
                    <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                             <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                        </div>
                        <input
                            type="email"
                            id="email"
                            bind:value={email}
                            class="block w-full pl-10 pr-3 py-3 bg-[#13151b] border border-gray-800 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all text-sm"
                            placeholder="name@example.com"
                            required
                        />
                    </div>
                </div>

                <!-- Password Input -->
                <div class="space-y-2">
                    <div class="flex justify-between items-center">
                        <label for="password" class="block text-sm font-medium text-gray-300">Password</label>
                        <a href="/forgot-password" class="text-sm font-medium text-green-500 hover:text-green-400 transition-colors">Forgot password?</a>
                    </div>
                    <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                           <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                        </div>
                        <input
                            type="password"
                            id="password"
                            bind:value={password}
                            class="block w-full pl-10 pr-3 py-3 bg-[#13151b] border border-gray-800 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all text-sm"
                            placeholder="••••••••"
                            required
                        />
                    </div>
                </div>

                <!-- Submit Button -->
                <button
                    type="submit"
                    disabled={loading}
                    class="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-black bg-green-500 hover:bg-green-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 focus:ring-offset-[#0a0b0f] transition-all disabled:opacity-70 disabled:cursor-not-allowed group"
                >
                    {#if loading}
                         <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Signing in...
                    {:else}
                        Sign in
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ml-2 group-hover:translate-x-1 transition-transform"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                    {/if}
                </button>
            </form>

            <div class="mt-8 text-center text-sm">
                <span class="text-gray-400">Don't have an account?</span>
                <a href="/register" class="font-medium text-green-500 hover:text-green-400 hover:underline transition-all ml-1">Create one</a>
            </div>
        </div>

    </div>
</div>
