import React, { useState, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Lock, CheckCircle, XCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from '../../hooks/useTranslation';

// Define the validation schema
const createResetPasswordSchema = (t: any) => z.object({
    password: z.string().min(8, t('passwordMinLength')),
    confirmPassword: z.string().min(1, t('confirmPasswordRequired')),
}).refine((data) => data.password === data.confirmPassword, {
    message: t('passwordsNotMatch'),
    path: ['confirmPassword'],
});

type ResetPasswordInputs = {
    password: string;
    confirmPassword: string;
};

const ResetPasswordForm: React.FC = () => {
    const { t } = useTranslation();
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();

    const [isValidating, setIsValidating] = useState(true);
    const [isTokenValid, setIsTokenValid] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ResetPasswordInputs>({
        resolver: zodResolver(createResetPasswordSchema(t)),
    });

    // Verify token on mount
    useEffect(() => {
        const verifyToken = async () => {
            if (!token) {
                setIsValidating(false);
                setIsTokenValid(false);
                return;
            }

            try {
                const response = await fetch(`/api/v1/auth/verify-reset-token/${token}`);
                const result = await response.json();

                setIsTokenValid(response.ok && result.success);
            } catch (err) {
                setIsTokenValid(false);
            } finally {
                setIsValidating(false);
            }
        };

        verifyToken();
    }, [token]);

    const onSubmit: SubmitHandler<ResetPasswordInputs> = async (data) => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch('/api/v1/auth/reset-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    token: token,
                    new_password: data.password,
                }),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                setIsSuccess(true);
                // Redirect to login after 3 seconds
                setTimeout(() => {
                    navigate('/login');
                }, 3000);
            } else {
                setError(result.detail || t('resetPasswordError'));
            }
        } catch (err) {
            setError(t('networkError'));
        } finally {
            setIsLoading(false);
        }
    };

    // Loading state
    if (isValidating) {
        return (
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 mx-auto text-blue-600 animate-spin" />
                    <p className="mt-4 text-gray-600 dark:text-gray-400">{t('verifyingToken')}</p>
                </div>
            </div>
        );
    }

    // Invalid token state
    if (!isTokenValid) {
        return (
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
                <div className="text-center">
                    <div className="mx-auto flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
                        <XCircle className="w-8 h-8 text-red-600" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        {t('invalidResetToken')}
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        {t('invalidResetTokenDesc')}
                    </p>
                    <Link
                        to="/forgot-password"
                        className="inline-flex items-center justify-center px-4 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-medium"
                    >
                        {t('requestNewLink')}
                    </Link>
                </div>
            </div>
        );
    }

    // Success state
    if (isSuccess) {
        return (
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
                <div className="text-center">
                    <div className="mx-auto flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                        <CheckCircle className="w-8 h-8 text-green-600" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        {t('passwordResetSuccess')}
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        {t('passwordResetSuccessDesc')}
                    </p>
                    <Link
                        to="/login"
                        className="inline-flex items-center justify-center px-4 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-medium"
                    >
                        {t('goToLogin')}
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
            <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {t('resetPasswordTitle')}
                </h1>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    {t('resetPasswordSubtitle')}
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {error && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-600">{error}</p>
                    </div>
                )}

                <div>
                    <label
                        htmlFor="password"
                        className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                    >
                        {t('newPassword')}
                    </label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <Lock className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                        </div>
                        <input
                            type="password"
                            id="password"
                            {...register('password')}
                            className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                            placeholder="••••••••"
                        />
                    </div>
                    {errors.password && (
                        <p className="mt-2 text-sm text-red-600">{errors.password.message}</p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="confirmPassword"
                        className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                    >
                        {t('confirmNewPassword')}
                    </label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <Lock className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                        </div>
                        <input
                            type="password"
                            id="confirmPassword"
                            {...register('confirmPassword')}
                            className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                            placeholder="••••••••"
                        />
                    </div>
                    {errors.confirmPassword && (
                        <p className="mt-2 text-sm text-red-600">{errors.confirmPassword.message}</p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex justify-center items-center text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800 disabled:opacity-50"
                >
                    {isLoading ? (
                        <span className="flex items-center">
                            <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5" />
                            {t('resetting')}
                        </span>
                    ) : (
                        t('resetPassword')
                    )}
                </button>

                <div className="text-center">
                    <Link
                        to="/login"
                        className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium"
                    >
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        {t('backToLogin')}
                    </Link>
                </div>
            </form>
        </div>
    );
};

export default ResetPasswordForm;
