import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Key, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import authService from '../services/auth.service';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const TokenSetup = () => {
    const [token, setToken] = useState('');
    const [message, setMessage] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSetToken = async () => {
        if (!token.trim()) {
            setMessage('Please enter a token');
            setIsSuccess(false);
            return;
        }

        setIsLoading(true);

        try {
            // Save token to localStorage
            localStorage.setItem('access_token', token.trim());

            // Fetch real user data from the backend
            const userData = await authService.getMe();
            localStorage.setItem('careops_user', JSON.stringify(userData.user));

            setMessage('✅ Token verified! Redirecting to dashboard...');
            setIsSuccess(true);

            // Redirect to dashboard after 2 seconds
            setTimeout(() => {
                navigate('/dashboard');
                window.location.reload(); // Force reload to use new token
            }, 2000);
        } catch (error) {
            // Token is invalid or backend is unreachable
            localStorage.removeItem('access_token');
            localStorage.removeItem('careops_user');
            setMessage(`❌ Invalid token or backend error: ${error?.response?.data?.detail || error.message}`);
            setIsSuccess(false);
            setToken('');
        } finally {
            setIsLoading(false);
        }
    };

    const handleClearAuth = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('careops_user');
        setToken('');
        setMessage('Auth data cleared');
        setIsSuccess(false);
    };

    const currentToken = localStorage.getItem('access_token');

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
            <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full mb-4">
                        <Key className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
                        Token Setup
                    </h1>
                    <p className="text-slate-600">
                        Paste your JWT token to authenticate with the backend
                    </p>
                </div>

                {/* Instructions */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
                    <h3 className="font-bold text-blue-900 mb-3">How to get your token:</h3>
                    <ol className="text-sm text-blue-800 space-y-2 list-decimal list-inside">
                        <li>Open Swagger UI: <a href={`${API_BASE_URL}/docs`} target="_blank" rel="noopener noreferrer" className="underline font-mono">{`${API_BASE_URL}/docs`}</a></li>
                        <li>Find <code className="bg-blue-100 px-2 py-1 rounded">POST /auth/login</code></li>
                        <li>Click "Try it out" and enter your credentials</li>
                        <li>Click "Execute"</li>
                        <li>Copy the <code className="bg-blue-100 px-2 py-1 rounded">access_token</code> value</li>
                        <li>Paste it below</li>
                    </ol>
                </div>

                {/* Current Token Status */}
                {currentToken && (
                    <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
                        <div className="flex items-center space-x-2 text-green-800">
                            <CheckCircle className="w-5 h-5" />
                            <span className="font-semibold">Token is currently set</span>
                        </div>
                        <p className="text-sm text-green-700 mt-2">
                            Token preview: {currentToken.substring(0, 30)}...
                        </p>
                    </div>
                )}

                {/* Token Input */}
                <div className="mb-6">
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                        JWT Token
                    </label>
                    <textarea
                        value={token}
                        onChange={(e) => setToken(e.target.value)}
                        placeholder="Paste your token here (starts with eyJ...)"
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none font-mono text-sm"
                        rows={4}
                        disabled={isLoading}
                    />
                </div>

                {/* Message */}
                {message && (
                    <div className={`mb-6 p-4 rounded-xl flex items-center space-x-2 ${isSuccess
                        ? 'bg-green-50 border border-green-200 text-green-800'
                        : 'bg-red-50 border border-red-200 text-red-800'
                        }`}>
                        {isSuccess ? (
                            <CheckCircle className="w-5 h-5" />
                        ) : (
                            <AlertCircle className="w-5 h-5" />
                        )}
                        <span>{message}</span>
                    </div>
                )}

                {/* Buttons */}
                <div className="flex space-x-4">
                    <button
                        onClick={handleSetToken}
                        disabled={isLoading}
                        className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isLoading ? (
                            <>
                                <Loader className="w-4 h-4 animate-spin" />
                                Verifying...
                            </>
                        ) : (
                            'Set Token & Continue'
                        )}
                    </button>
                    <button
                        onClick={handleClearAuth}
                        disabled={isLoading}
                        className="px-6 py-3 border-2 border-slate-300 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        Clear Auth
                    </button>
                </div>

                {/* Skip Option */}
                <div className="mt-6 text-center">
                    <button
                        onClick={() => navigate('/dashboard')}
                        disabled={isLoading}
                        className="text-sm text-slate-500 hover:text-slate-700 underline disabled:opacity-60"
                    >
                        Skip and go to dashboard (will use existing token if any)
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TokenSetup;
