'use client';

import React from 'react';
import LoadingSpinner from './LoadingSpinner';
import LoadingText from './LoadingText';

interface PageLoaderProps {
    message?: string;
    submessage?: string;
    showLogo?: boolean;
}

const PageLoader: React.FC<PageLoaderProps> = ({
    message = 'Loading',
    submessage = 'Please wait while we prepare your content',
    showLogo = true
}) => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            <div className="text-center space-y-6 p-8">
                {/* Logo */}
                {showLogo && (
                    <div className="animate-bounce-in">
                        <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center animate-pulse-slow">
                            <i className="fas fa-server text-white text-3xl" />
                        </div>
                    </div>
                )}

                {/* Loading Spinner */}
                <div className="animate-fade-in-up animate-delay-200">
                    <LoadingSpinner size="xl" color="primary" className="mx-auto mb-4" />
                </div>

                {/* Loading Text */}
                <div className="animate-fade-in-up animate-delay-300">
                    <LoadingText 
                        text={message} 
                        className="text-2xl font-semibold text-white mb-2" 
                    />
                    <p className="text-gray-400 text-lg">{submessage}</p>
                </div>

                {/* Progress Dots */}
                <div className="animate-fade-in-up animate-delay-500">
                    <div className="flex justify-center space-x-2 loading-dots">
                        <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
                        <span className="w-3 h-3 bg-purple-500 rounded-full"></span>
                        <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PageLoader;