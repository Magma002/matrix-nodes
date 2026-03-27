/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,

    devIndicators: {
        buildActivity: false,
        buildActivityPosition: 'bottom-right',
    },

    // Disable error overlay in development
    onDemandEntries: {
        maxInactiveAge: 25 * 1000,
        pagesBufferLength: 2,
    },

    // Disable TypeScript and ESLint errors from blocking the build
    typescript: {
        ignoreBuildErrors: true,
    },
    
    eslint: {
        ignoreDuringBuilds: true,
    },

    experimental: {
        // Remove turbo config as it's not a valid option
    },

    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'images.unsplash.com',
            },
        ],
    },

    env: {
        CUSTOM_KEY: process.env.CUSTOM_KEY,
    },

    async rewrites() {
        const backendUrl = process.env.BACKEND_URL || 'http://localhost:25589';
        console.log(`[Next.js] Using backend URL: ${backendUrl}`);

        return [
            {
                source: '/api/:path*',
                destination: `${backendUrl}/api/:path*`,
            },
        ];
    },
};

module.exports = nextConfig;