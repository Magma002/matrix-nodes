'use client';

import React, { Suspense } from 'react';
import PaymentPageContent from './PaymentPageContent';
import PageWrapper from '@/components/ui/PageWrapper';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

const PaymentPage = () => {
    return (
        <Suspense fallback={
            <PageWrapper currentPage="payment">
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <LoadingSpinner size="xl" color="primary" className="mx-auto mb-6" />
                        <h2 className="text-2xl font-bold text-white mb-2">Loading Payment Page</h2>
                        <p className="text-gray-400">Please wait...</p>
                    </div>
                </div>
            </PageWrapper>
        }>
            <PaymentPageContent />
        </Suspense>
    );
};

export default PaymentPage;
