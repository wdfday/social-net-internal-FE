import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigationActions } from '../../../shared';
import { authService } from '../services';
import { useAuthStore } from '../stores';
import { useProfileStore } from '../../profile';
import { useProjectStore } from '../../projects';
import { GoogleSignInButton, ForgotPasswordModal } from '../components';
import type { AuthenticationRequest } from '../types';
import { Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';

interface FormErrors {
    email?: string;
    password?: string;
    general?: string;
}

export const LoginPage: React.FC = () => {
    const { t } = useTranslation();
    const [formData, setFormData] = useState<AuthenticationRequest>({
        email: '',
        password: ''
    });

    const [errors, setErrors] = useState<FormErrors>({});
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);

    const { navigate } = useNavigationActions();
    const { setAccessToken, fetchUserRoles } = useAuthStore();
    const { fetchProfile } = useProfileStore();
    const { fetchMyProjects } = useProjectStore();

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        // Email validation
        if (!formData.email) {
            newErrors.email = t('validation.required');
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = t('validation.invalidEmail');
        }

        // Password validation
        if (!formData.password) {
            newErrors.password = t('validation.required');
        } else if (formData.password.length < 1) {
            newErrors.password = t('validation.passwordTooShort', { min: 1 });
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear specific field error when user starts typing
        if (errors[name as keyof FormErrors]) {
            setErrors(prev => ({
                ...prev,
                [name]: undefined
            }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);
        setErrors({});

        try {
            const response = await authService.login(formData);

            if (response.data && response.data.authenticated) {
                setAccessToken(response.data.token);
                loadUserDataInBackground();
                navigate('/dashboard', { replace: true });
            } else {
                throw new Error('Sign-in failed. Please try again.');
            }

        } catch (error: unknown) {
            console.error('Login error:', error);
            const errorMessage = error instanceof Error ? error.message : 'An error occurred. Please try again.';
            setErrors({ general: errorMessage });
        } finally {
            setIsLoading(false);
        }
    };

    const togglePasswordVisibility = () => {
        setShowPassword(prev => !prev);
    };

    const handleGoogleSignIn = async (data: { idToken: string; user: { email: string; name: string; picture?: string } }) => {
        if (!isLoading) {
            try {
                const response = await authService.authenticateWithGoogle(data.idToken);

                if (response.data && response.data.authenticated) {
                    setAccessToken(response.data.token);
                    loadUserDataInBackground();
                    navigate('/dashboard', { replace: true });
                } else {
                    throw new Error('Google sign-in failed. Please try again.');
                }

            } catch (error: unknown) {
                console.error('Google auth error:', error);
                const errorMessage = error instanceof Error ? error.message : 'Google sign-in failed. Please try again.';
                setErrors({ general: errorMessage });
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleGoogleSignInError = (error: Error) => {
        console.error('Google sign-in error:', error);
        setErrors({ general: 'Google sign-in failed. Please try again.' });
    };

    const loadUserDataInBackground = async () => {
        try {
            await fetchUserRoles();
            await fetchProfile();
            setTimeout(async () => {
                try {
                    await fetchMyProjects();
                } catch (error) {
                    console.error('Error loading secondary data:', error);
                }
            }, 500);
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-purple-950 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Animated background blobs */}
            <div className="absolute -left-32 -top-32 w-72 h-72 bg-purple-300 dark:bg-purple-900 rounded-full blur-[120px] opacity-40 dark:opacity-25 animate-pulse" />
            <div className="absolute -right-24 top-20 w-64 h-64 bg-pink-300 dark:bg-pink-900 rounded-full blur-[100px] opacity-35 dark:opacity-20 animate-pulse" style={{ animationDelay: '1s' }} />
            <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-blue-300 dark:bg-blue-900 rounded-full blur-[130px] opacity-30 dark:opacity-15 animate-pulse" style={{ animationDelay: '2s' }} />

            {/* Login Card */}
            <div className="relative w-full max-w-md">
                <div className="bg-white dark:bg-gray-950 backdrop-blur-xl rounded-2xl shadow-2xl dark:shadow-purple-900/30 border border-gray-200 dark:border-gray-800 p-8 space-y-6 animate-fade-in">
                    {/* Header */}
                    <div className="text-center space-y-4">
                        <div className="flex items-center justify-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 via-purple-600 to-purple-700 dark:from-purple-700 dark:via-purple-800 dark:to-purple-900 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30 dark:shadow-purple-900/30">
                                <img src="/flowx.svg" alt="FlowX Logo" className="w-7 h-7" />
                            </div>
                            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 dark:from-purple-400 dark:to-purple-500 bg-clip-text text-transparent">FlowX</h1>
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('auth.login')}</h2>
                            <p className="text-gray-600 dark:text-gray-400 mt-2">{t('auth.orContinueWith')}</p>
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Error Banner */}
                        {errors.general && (
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-lg p-4 text-sm animate-slide-down">
                                {errors.general}
                            </div>
                        )}

                        {/* Email Field */}
                        <div className="space-y-2">
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                {t('auth.email')}
                            </label>
                            <div className="relative">
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-500 dark:text-purple-400">
                                    <Mail className="w-5 h-5" />
                                </div>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    className={`w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border rounded-lg text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 transition-all duration-200 ${errors.email
                                        ? 'border-red-300 dark:border-red-700 focus:ring-red-500/30'
                                        : 'border-gray-300 dark:border-gray-600 focus:ring-purple-500/30 focus:border-purple-500 dark:focus:border-purple-400'
                                        }`}
                                    placeholder="you@example.com"
                                />
                            </div>
                            {errors.email && (
                                <p className="text-sm text-red-600 dark:text-red-400">{errors.email}</p>
                            )}
                        </div>

                        {/* Password Field */}
                        <div className="space-y-2">
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                {t('auth.password')}
                            </label>
                            <div className="relative">
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-500 dark:text-purple-400">
                                    <Lock className="w-5 h-5" />
                                </div>
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    required
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    className={`w-full pl-11 pr-12 py-3 bg-gray-50 dark:bg-gray-800 border rounded-lg text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 transition-all duration-200 ${errors.password
                                        ? 'border-red-300 dark:border-red-700 focus:ring-red-500/30'
                                        : 'border-gray-300 dark:border-gray-600 focus:ring-purple-500/30 focus:border-purple-500 dark:focus:border-purple-400'
                                        }`}
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={togglePasswordVisibility}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-600 dark:hover:text-purple-500 transition-colors duration-200"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="text-sm text-red-600 dark:text-red-400">{errors.password}</p>
                            )}
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 dark:from-purple-700 dark:to-purple-800 dark:hover:from-purple-800 dark:hover:to-purple-900 text-white font-semibold py-3 rounded-lg shadow-lg shadow-purple-500/30 dark:shadow-purple-900/20 hover:shadow-xl hover:shadow-purple-500/40 dark:hover:shadow-purple-900/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-lg flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>{t('common.loading')}</span>
                                </>
                            ) : (
                                t('auth.login')
                            )}
                        </button>

                        {/* Divider */}
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400">{t('auth.orContinueWith')}</span>
                            </div>
                        </div>

                        {/* Google Sign-In */}
                        <div>
                            <GoogleSignInButton
                                onSuccess={handleGoogleSignIn}
                                onError={handleGoogleSignInError}
                            />
                        </div>
                    </form>

                    {/* Footer */}
                    <div className="text-center">
                        <button
                            onClick={() => setShowForgotPasswordModal(true)}
                            className="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-500 font-medium transition-colors duration-200"
                        >
                            {t('auth.forgotPassword')}
                        </button>
                    </div>
                </div>
            </div>

            {/* Forgot Password Modal */}
            <ForgotPasswordModal
                isOpen={showForgotPasswordModal}
                onClose={() => setShowForgotPasswordModal(false)}
            />
        </div>
    );
};