import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [react(), tailwindcss()],
    server: {
        port: 5173,
        // Allow Google OAuth redirect to work by relaxing COOP headers in dev
        headers: {
            'Cross-Origin-Opener-Policy': 'unsafe-none',
            'Cross-Origin-Embedder-Policy': 'unsafe-none',
        },
        proxy: {
            '/auth': 'http://localhost:5000',
            '/farmer': 'http://localhost:5000',
            '/crop': 'http://localhost:5000',
            '/module': 'http://localhost:5000',
        },
    },
});
