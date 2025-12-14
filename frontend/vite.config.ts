import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
	server: {
		proxy: {
			'/auth': 'http://localhost:3000',
			'/api': 'http://localhost:3000',
			'/dashboard': 'http://localhost:3000',
			'/send': 'http://localhost:3000',
			'/report': 'http://localhost:3000',
			'/config': 'http://localhost:3000',
			'/user': 'http://localhost:3000',
			'/batch-status': 'http://localhost:3000',
			'/scheduled-jobs': 'http://localhost:3000',
			'/uploads': 'http://localhost:3000'
		}
	}
});
