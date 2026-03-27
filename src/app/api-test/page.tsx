'use client';

import { useState, useEffect } from 'react';

export default function ApiTestPage() {
  const [results, setResults] = useState<any>({});
  const [loading, setLoading] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setToken(localStorage.getItem('authToken'));
    }
  }, []);

  const testEndpoint = async (endpoint: string, requiresAuth: boolean = false) => {
    setLoading(endpoint);
    try {
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (requiresAuth) {
        const token = localStorage.getItem('authToken');
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
      }

      const response = await fetch(`/api${endpoint}`, {
        method: 'GET',
        headers,
      });

      const data = await response.json();
      
      setResults(prev => ({
        ...prev,
        [endpoint]: {
          status: response.status,
          success: response.ok,
          data: data,
          timestamp: new Date().toISOString()
        }
      }));
    } catch (error) {
      setResults(prev => ({
        ...prev,
        [endpoint]: {
          status: 'ERROR',
          success: false,
          error: error.message,
          timestamp: new Date().toISOString()
        }
      }));
    } finally {
      setLoading(null);
    }
  };

  const endpoints = [
    { path: '/health', name: 'Health Check', auth: false },
    { path: '/custom-games', name: 'Custom Games', auth: false },
    { path: '/game-plans', name: 'Game Plans', auth: false },
    { path: '/pterodactyl/eggs', name: 'Pterodactyl Eggs', auth: true },
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">API Endpoint Testing</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {endpoints.map(endpoint => (
            <div key={endpoint.path} className="bg-gray-800 p-6 rounded-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">{endpoint.name}</h3>
                <div className="flex items-center gap-2">
                  {endpoint.auth && (
                    <span className="text-xs bg-yellow-600 px-2 py-1 rounded">AUTH</span>
                  )}
                  <button
                    onClick={() => testEndpoint(endpoint.path, endpoint.auth)}
                    disabled={loading === endpoint.path}
                    className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 px-4 py-2 rounded text-sm"
                  >
                    {loading === endpoint.path ? 'Testing...' : 'Test'}
                  </button>
                </div>
              </div>
              
              <div className="text-sm text-gray-400 mb-2">
                GET /api{endpoint.path}
              </div>

              {results[endpoint.path] && (
                <div className="mt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      results[endpoint.path].success ? 'bg-green-600' : 'bg-red-600'
                    }`}>
                      {results[endpoint.path].status}
                    </span>
                    <span className="text-xs text-gray-400">
                      {results[endpoint.path].timestamp}
                    </span>
                  </div>
                  
                  <pre className="bg-gray-700 p-3 rounded text-xs overflow-auto max-h-40">
                    {JSON.stringify(
                      results[endpoint.path].data || results[endpoint.path].error, 
                      null, 
                      2
                    )}
                  </pre>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-gray-800 p-6 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Authentication Status</h3>
          <div className="space-y-2 text-sm">
            <div>Token Present: <span className={token ? 'text-green-400' : 'text-red-400'}>
              {token ? 'Yes' : 'No'}
            </span></div>
            <div>Token Preview: <code className="bg-gray-700 px-2 py-1 rounded">
              {token?.substring(0, 20) || 'No token'}...
            </code></div>
          </div>
        </div>
      </div>
    </div>
  );
}