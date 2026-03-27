'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/utils/api';

export default function AuthTestPage() {
  const [tokenInfo, setTokenInfo] = useState<any>(null);
  const [apiTest, setApiTest] = useState<any>(null);

  useEffect(() => {
    // Check token info
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('novanodes-user');
    
    setTokenInfo({
      hasToken: !!token,
      tokenLength: token?.length || 0,
      tokenPreview: token ? `${token.substring(0, 20)}...` : 'No token',
      hasUser: !!user,
      user: user ? JSON.parse(user) : null,
      isAuthenticated: apiClient.isAuthenticated()
    });

    // Test API call
    testApiCall();
  }, []);

  const testApiCall = async () => {
    try {
      const response = await apiClient.get('/health');
      setApiTest({ success: true, data: response });
    } catch (error) {
      setApiTest({ success: false, error: error.message });
    }
  };

  const clearAuth = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('novanodes-user');
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Authentication Debug</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Token Info */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">Token Information</h2>
            <div className="space-y-2 text-sm">
              <div>Has Token: <span className={tokenInfo?.hasToken ? 'text-green-400' : 'text-red-400'}>
                {tokenInfo?.hasToken ? 'Yes' : 'No'}
              </span></div>
              <div>Token Length: {tokenInfo?.tokenLength}</div>
              <div>Token Preview: <code className="bg-gray-700 px-2 py-1 rounded">{tokenInfo?.tokenPreview}</code></div>
              <div>Has User: <span className={tokenInfo?.hasUser ? 'text-green-400' : 'text-red-400'}>
                {tokenInfo?.hasUser ? 'Yes' : 'No'}
              </span></div>
              <div>Is Authenticated: <span className={tokenInfo?.isAuthenticated ? 'text-green-400' : 'text-red-400'}>
                {tokenInfo?.isAuthenticated ? 'Yes' : 'No'}
              </span></div>
            </div>
            
            {tokenInfo?.user && (
              <div className="mt-4">
                <h3 className="font-semibold mb-2">User Data:</h3>
                <pre className="bg-gray-700 p-3 rounded text-xs overflow-auto">
                  {JSON.stringify(tokenInfo.user, null, 2)}
                </pre>
              </div>
            )}
          </div>

          {/* API Test */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">API Test</h2>
            <button 
              onClick={testApiCall}
              className="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded mb-4"
            >
              Test API Call
            </button>
            
            {apiTest && (
              <div className="mt-4">
                <div>Status: <span className={apiTest.success ? 'text-green-400' : 'text-red-400'}>
                  {apiTest.success ? 'Success' : 'Failed'}
                </span></div>
                <pre className="bg-gray-700 p-3 rounded text-xs overflow-auto mt-2">
                  {JSON.stringify(apiTest.success ? apiTest.data : apiTest.error, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 space-x-4">
          <button 
            onClick={clearAuth}
            className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded"
          >
            Clear Authentication
          </button>
          <a 
            href="/login"
            className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded inline-block"
          >
            Go to Login
          </a>
        </div>
      </div>
    </div>
  );
}