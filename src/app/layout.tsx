import type { Metadata } from 'next';
import { ToastProvider } from '@/contexts/ToastContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AuthProvider } from '@/contexts/AuthContext';
import SupportWidget from '@/components/support/SupportWidget';
import ConditionalSupportWidget from '@/components/support/ConditionalSupportWidget';
import Navigation from '@/components/ui/Navigation';
import './globals.css';

export const metadata: Metadata = {
    title: 'Nova Nodes - Deploy High-Performance Servers in Seconds',
    description: 'Deploy Minecraft servers, web hosting, and Discord bots in 60 seconds. Enterprise-grade infrastructure with 99.99% uptime. Trusted by 50,000+ developers worldwide.',
    keywords: 'minecraft hosting, game server hosting, web hosting, discord bot hosting, dedicated servers, VPS hosting, nova nodes',
    authors: [{ name: 'Nova Nodes Team' }],
    openGraph: {
        title: 'Nova Nodes - Enterprise Game & Web Hosting',
        description: 'Deploy high-performance servers in seconds. Minecraft, Web & Bot hosting with 99.99% uptime guarantee.',
        type: 'website',
        url: 'https://novanodes.com',
        siteName: 'Nova Nodes',
        images: [
            {
                url: '/assets/nova-logo.gif',
                width: 1200,
                height: 630,
                alt: 'Nova Nodes - Enterprise Hosting Solutions',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Nova Nodes - Enterprise Game & Web Hosting',
        description: 'Deploy high-performance servers in seconds. Minecraft, Web & Bot hosting with 99.99% uptime guarantee.',
        images: ['/assets/nova-logo.gif'],
        creator: '@novanodes',
        site: '@novanodes',
    },
    viewport: 'width=device-width, initial-scale=1',
    robots: 'index, follow',
    icons: {
        icon: [
            { url: '/assets/nova-logo.gif', sizes: '16x16', type: 'image/gif' },
            { url: '/assets/nova-logo.gif', sizes: '32x32', type: 'image/gif' },
        ],
        apple: [
            { url: '/assets/nova-logo.gif', sizes: '180x180', type: 'image/gif' },
        ],
        shortcut: '/assets/nova-logo.gif',
    },
    manifest: '/site.webmanifest',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@500;600;700&family=Inter:wght@300;400;500;600&family=Space+Grotesk:wght@300;400;500;600;700&family=Poppins:wght@600&display=swap"
                    rel="stylesheet"
                />
                <link
                    href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
                    rel="stylesheet"
                />
                <link
                    rel="stylesheet"
                    href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
                />
                <link
                    rel="icon"
                    type="image/gif"
                    href="/assets/nova-logo.gif"
                />
                <link
                    rel="apple-touch-icon"
                    sizes="180x180"
                    href="/assets/nova-logo.gif"
                />
                <link
                    rel="icon"
                    type="image/png"
                    sizes="32x32"
                    href="/assets/nova-logo.gif"
                />
                <link
                    rel="icon"
                    type="image/png"
                    sizes="16x16"
                    href="/assets/nova-logo.gif"
                />
                <link
                    rel="shortcut icon"
                    href="/assets/nova-logo.gif"
                />
                <link
                    rel="manifest"
                    href="/site.webmanifest"
                />
                <meta name="theme-color" content="#8b5cf6" />
                <meta name="msapplication-TileColor" content="#8b5cf6" />
                <meta name="msapplication-config" content="/browserconfig.xml" />
                <script src="https://checkout.razorpay.com/v1/checkout.js" async></script>
                
                {/* Disable Next.js Error Overlay */}
                <script
                    dangerouslySetInnerHTML={{
                        __html: `
                            if (typeof window !== 'undefined') {
                                // Disable Next.js error overlay
                                window.__NEXT_DATA__ = window.__NEXT_DATA__ || {};
                                
                                // Hide error overlay on load
                                document.addEventListener('DOMContentLoaded', function() {
                                    const hideErrorElements = () => {
                                        const selectors = [
                                            '[data-nextjs-dialog-overlay]',
                                            '[data-nextjs-toast]',
                                            '[data-nextjs-dialog]',
                                            'nextjs-portal',
                                            '.__next-error-overlay',
                                            '.__next-dev-error-overlay',
                                            '#__next-build-watcher',
                                            'button[aria-label*="issues"]',
                                            'button[aria-label*="error"]',
                                            'div[role="button"][aria-label*="issues"]',
                                            'div[role="button"][aria-label*="error"]'
                                        ];
                                        
                                        selectors.forEach(selector => {
                                            const elements = document.querySelectorAll(selector);
                                            elements.forEach(el => {
                                                el.style.display = 'none';
                                                el.style.visibility = 'hidden';
                                                el.style.opacity = '0';
                                                el.style.pointerEvents = 'none';
                                            });
                                        });
                                    };
                                    
                                    // Run immediately and on mutations
                                    hideErrorElements();
                                    
                                    // Watch for new error elements
                                    const observer = new MutationObserver(hideErrorElements);
                                    observer.observe(document.body, { 
                                        childList: true, 
                                        subtree: true 
                                    });
                                });
                            }
                        `
                    }}
                />
            </head>
            <body
                className="font-sans text-white antialiased overflow-x-hidden selection:bg-primary/30"
                suppressHydrationWarning={true}
                style={{ 
                    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
                    backgroundColor: '#05070B'
                }}
            >
                <ThemeProvider>
                    <AuthProvider>
                        <ToastProvider>
                            <Navigation />
                            {children}
                            <ConditionalSupportWidget />
                        </ToastProvider>
                    </AuthProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}