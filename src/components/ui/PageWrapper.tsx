'use client';

import React, { useEffect, useState } from 'react';
import Footer from './Footer';
import ScrollToTop from './ScrollToTop';
// Removed MouseSparkles import for performance optimization
import { useScrollAnimation } from '@/hooks/useScroll';

interface PageWrapperProps {
    children: React.ReactNode;
    currentPage?: string;
    className?: string;
    showNavigation?: boolean;
}

const PageWrapper: React.FC<PageWrapperProps> = ({
    children,
    currentPage = 'home',
    className = '',
    showNavigation = true,
}) => {
    const [particles, setParticles] = useState<Array<{ left: string, delay: string, duration: string }>>([]);
    const [isPageLoaded, setIsPageLoaded] = useState(false);
    const [transitionDirection, setTransitionDirection] = useState<'left' | 'right' | 'none'>('none');

    // Enable scroll animations
    useScrollAnimation();

    // Page order for transition direction
    const pageOrder = [
        'home', 'minecraft', 'vps', 'web', 'bot', 'domain',
        'about', 'legal', 'contact', 'partner', 'payment'
    ];

    // Handle page transitions
    useEffect(() => {
        const previousPage = sessionStorage.getItem('previousPage');
        const currentPageIndex = pageOrder.indexOf(currentPage);
        const previousPageIndex = previousPage ? pageOrder.indexOf(previousPage) : -1;

        if (previousPageIndex !== -1 && currentPageIndex !== -1) {
            if (currentPageIndex > previousPageIndex) {
                setTransitionDirection('right'); // Moving forward (left to right)
            } else if (currentPageIndex < previousPageIndex) {
                setTransitionDirection('left'); // Moving backward (right to left)
            }
        }

        // Store current page for next transition
        sessionStorage.setItem('previousPage', currentPage);

        // Trigger page load animation
        setIsPageLoaded(false);
        const timer = setTimeout(() => {
            setIsPageLoaded(true);
        }, 100);

        return () => clearTimeout(timer);
    }, [currentPage]);

    // Generate optimized particles on client side only - Reduced to 4
    useEffect(() => {
        const particleData = Array.from({ length: 4 }).map(() => ({
            left: `${Math.random() * 100}%`,
            delay: `${Math.random() * 15}s`,
            duration: `${15 + Math.random() * 10}s`,
        }));
        setParticles(particleData);
    }, []);

    // Handle anchor links for smooth scrolling
    useEffect(() => {
        const handleAnchorClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const anchor = target.closest('a[href^="#"]');

            if (anchor) {
                const href = anchor.getAttribute('href');
                if (href && href !== '#') {
                    const targetId = href.substring(1);
                    const targetElement = document.getElementById(targetId);

                    if (targetElement) {
                        e.preventDefault();
                        const elementPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
                        const offsetPosition = elementPosition - 80;

                        window.scrollTo({
                            top: offsetPosition,
                            behavior: 'smooth',
                        });
                    }
                }
            }
        };

        document.addEventListener('click', handleAnchorClick);
        return () => document.removeEventListener('click', handleAnchorClick);
    }, []);

    // Get transition classes based on direction
    const getTransitionClasses = () => {
        if (!isPageLoaded) {
            if (transitionDirection === 'right') {
                return 'page-enter-from-right';
            } else if (transitionDirection === 'left') {
                return 'page-enter-from-left';
            }
            return 'page-enter';
        } else {
            if (transitionDirection === 'right') {
                return 'page-enter-from-right-active';
            } else if (transitionDirection === 'left') {
                return 'page-enter-from-left-active';
            }
            return 'page-enter-active';
        }
    };

    return (
        <div className={`min-h-screen bg-slate-950 ${className} ${getTransitionClasses()}`}>
            {/* Dark Animated Background with Sparkles */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                {/* Deep Dark Base */}
                <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-gray-900 to-slate-950" />

                {/* Optimized Dark Color Gradients - Minimal blur for performance */}
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-radial from-blue-900/20 via-blue-800/10 to-transparent rounded-full blur-md" />
                    <div className="absolute top-1/4 right-0 w-80 h-80 bg-gradient-radial from-purple-900/15 via-purple-800/5 to-transparent rounded-full blur-md" />
                    <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-gradient-radial from-indigo-900/15 via-indigo-800/5 to-transparent rounded-full blur-md" />
                </div>

                {/* Dark Grid Pattern */}
                <div className="absolute inset-0 opacity-5">
                    <div className="absolute inset-0" style={{
                        backgroundImage: `
                            linear-gradient(rgba(148, 163, 184, 0.05) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(148, 163, 184, 0.05) 1px, transparent 1px)
                        `,
                        backgroundSize: '60px 60px'
                    }} />
                </div>

                {/* Optimized Animated Sparkles - Reduced count for performance */}
                <div className="absolute inset-0">
                    {/* Large Sparkles - Reduced to 2 */}
                    {[
                        { left: 15.5, top: 25.3, delay: 0.5, duration: 3.2 },
                        { left: 78.2, top: 65.8, delay: 1.8, duration: 2.7 }
                    ].map((sparkle, i) => (
                        <div
                            key={`sparkle-large-${i}`}
                            className="absolute w-2 h-2 bg-slate-300 rounded-full animate-sparkle opacity-60"
                            style={{
                                left: `${sparkle.left}%`,
                                top: `${sparkle.top}%`,
                                animationDelay: `${sparkle.delay}s`,
                                animationDuration: `${sparkle.duration}s`,
                                willChange: 'transform, opacity',
                            }}
                        />
                    ))}

                    {/* Medium Sparkles - Reduced to 3 */}
                    {[
                        { left: 25.3, top: 45.7, delay: 1.2, duration: 2.8 },
                        { left: 67.8, top: 78.2, delay: 2.5, duration: 3.1 },
                        { left: 89.4, top: 56.1, delay: 3.1, duration: 3.5 }
                    ].map((sparkle, i) => (
                        <div
                            key={`sparkle-medium-${i}`}
                            className="absolute w-1.5 h-1.5 bg-blue-400 rounded-full animate-sparkle opacity-50"
                            style={{
                                left: `${sparkle.left}%`,
                                top: `${sparkle.top}%`,
                                animationDelay: `${sparkle.delay}s`,
                                animationDuration: `${sparkle.duration}s`,
                                willChange: 'transform, opacity',
                            }}
                        />
                    ))}

                    {/* Small Sparkles - Reduced to 3 */}
                    {[
                        { left: 8.4, top: 67.2, delay: 0.3, duration: 1.8 },
                        { left: 73.6, top: 23.9, delay: 1.6, duration: 2.2 },
                        { left: 41.8, top: 89.1, delay: 2.9, duration: 1.5 }
                    ].map((sparkle, i) => (
                        <div
                            key={`sparkle-small-${i}`}
                            className="absolute w-1 h-1 bg-purple-400 rounded-full animate-sparkle opacity-40"
                            style={{
                                left: `${sparkle.left}%`,
                                top: `${sparkle.top}%`,
                                animationDelay: `${sparkle.delay}s`,
                                animationDuration: `${sparkle.duration}s`,
                                willChange: 'transform, opacity',
                            }}
                        />
                    ))}
                </div>

                {/* Floating Dark Particles - GPU accelerated */}
                {particles.map((particle, i) => (
                    <div
                        key={i}
                        className="particle absolute w-1 h-1 bg-slate-500/40 rounded-full animate-particle-float"
                        style={{
                            left: particle.left,
                            animationDelay: particle.delay,
                            animationDuration: particle.duration,
                            willChange: 'transform, opacity',
                        }}
                    />
                ))}

                {/* Animated Noise Texture - Simplified */}
                <div className="absolute inset-0 opacity-3 mix-blend-overlay">
                    <div className="absolute inset-0" style={{
                        backgroundImage: `
                            radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.2) 0%, transparent 50%),
                            radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.2) 0%, transparent 50%)
                        `
                    }} />
                </div>
            </div>

            {/* header backgrounds removed */}

            {/* Navigation removed - now in layout */}

            {/* Main Content */}
            <main className={`relative z-10 ${showNavigation ? 'pt-24' : ''} ${isPageLoaded ? 'content-fade-in' : ''}`}>
                {children}
            </main>

            {/* Footer */}
            <Footer />

            {/* Scroll to Top Button */}
            <ScrollToTop />
        </div>
    );
};

export default PageWrapper;