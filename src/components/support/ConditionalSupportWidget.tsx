'use client';

import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import SupportWidget from './SupportWidget';

export default function ConditionalSupportWidget() {
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuth();

  // Don't show support widget on login/register pages or when not authenticated
  const hideOnPages = ['/login', '/register'];
  const shouldHide = hideOnPages.includes(pathname) || !isAuthenticated || !user;

  if (shouldHide) {
    return null;
  }

  return <SupportWidget />;
}