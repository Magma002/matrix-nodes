'use client';

import { useEffect, useState, useCallback } from 'react';

interface UseScrollOptions {
    smooth?: boolean;
    offset?: number;
}

export const useScroll = (options: UseScrollOptions = {}) => {
    const { smooth = true, offset = 80 } = options;
    const [isScrolled, setIsScrolled] = useState(false);
    const [scrollY, setScrollY] = useState(0);

    // Smooth scroll to element
    const scrollTo = useCallback((targetId: string, customOffset?: number) => {
        const target = document.getElementById(targetId);
        if (!target) return;

        const elementPosition = target.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = elementPosition - (customOffset ?? offset);

        window.scrollTo({
            top: offsetPosition,
            behavior: smooth ? 'smooth' : 'auto',
        });
    }, [smooth, offset]);

    // Scroll to top
    const scrollToTop = useCallback(() => {
        window.scrollTo({
            top: 0,
            behavior: smooth ? 'smooth' : 'auto',
        });
    }, [smooth]);

    // Track scroll position
    useEffect(() => {
        const handleScroll = () => {
            setScrollY(window.scrollY);
            setIsScrolled(window.scrollY > 100);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll(); // Initial check

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return {
        scrollTo,
        scrollToTop,
        isScrolled,
        scrollY,
    };
};

// Hook for scroll animations
export const useScrollAnimation = () => {
    useEffect(() => {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px',
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-fade-in-up');
                    entry.target.classList.remove('opacity-0');
                }
            });
        }, observerOptions);

        // Observe all sections with scroll-animate class
        const sections = document.querySelectorAll('[data-scroll-animate]');
        sections.forEach((section) => {
            section.classList.add('opacity-0', 'transition-all', 'duration-700', 'ease-out');
            observer.observe(section);
        });

        return () => {
            sections.forEach((section) => observer.unobserve(section));
        };
    }, []);
};

