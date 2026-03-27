'use client';

import React, { useEffect, useState } from 'react';
import { useScroll } from '@/hooks/useScroll';

const ScrollToTop: React.FC = () => {
    const { scrollToTop, isScrolled } = useScroll();

    return (
        <>
            {isScrolled && (
                <button
                    onClick={scrollToTop}
                    className="fixed bottom-8 right-8 z-50 w-12 h-12 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 group"
                    aria-label="Scroll to top"
                >
                    <i className="fas fa-arrow-up text-white group-hover:animate-bounce" />
                </button>
            )}
        </>
    );
};

export default ScrollToTop;

