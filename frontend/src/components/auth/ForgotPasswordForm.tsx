import React, { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Mail, ArrowLeft, Loader2, KeyRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from '../../hooks/useTranslation';

// Schema for email step
const forgotPasswordSchema = (t: any) => z.object({
  identifier: z.string().min(3, t('identifierRequired')),
});

// Schema for code step
const verifyCodeSchema = (t: any) => z.object({
  code: z.string().length(6, 'Authentication code must be 6 digits').regex(/^\d+$/, 'Code must be numeric'),
});

type ForgotPasswordInputs = {
  identifier: string;
};

type VerifyCodeInputs = {
  code: string;
};

const ForgotPasswordForm: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Form for Email Step
  const {
    register: registerEmail,
    handleSubmit: handleSubmitEmail,
    formState: { errors: emailErrors },
  } = useForm<ForgotPasswordInputs>({
    resolver: zodResolver(forgotPasswordSchema(t)),
  });

  // Form for Code Step
  const {
    register: registerCode,
    handleSubmit: handleSubmitCode,
    formState: { errors: codeErrors },
  } = useForm<VerifyCodeInputs>({
    resolver: zodResolver(verifyCodeSchema(t)),
  });

  const onEmailSubmit: SubmitHandler<ForgotPasswordInputs> = async (data) => {
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch('/api/v1/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setStep('code');
        setSuccessMessage(t('resetLinkSent') || 'Code sent! Check your email.');
      } else {
        setError(result.detail || t('forgotPasswordError'));
      }
    } catch (err) {
      setError(t('networkError'));
    } finally {
      setIsLoading(false);
    }
  };

  const onCodeSubmit: SubmitHandler<VerifyCodeInputs> = (data) => {
    // Redirect to the reset password page with the code in the URL
    // Currently expecting /reset-password/:token
    navigate(`/reset-password/${data.code}`);
  };

  // Render Email Step
  if (step === 'email') {
    return (
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('forgotPasswordTitle')}
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {t('forgotPasswordSubtitle')}
          </p>
        </div>

        <form onSubmit={handleSubmitEmail(onEmailSubmit)} className="space-y-6">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div>
            <label
              htmlFor="identifier"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >
              {t('identifierOrEmail')}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Mail className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </div>
              <input
                type="text"
                id="identifier"
                {...registerEmail('identifier')}
                className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                placeholder={t('identifierOrEmailPlaceholder')}
              />
            </div>
            {emailErrors.identifier && (
              <p className="mt-2 text-sm text-red-600">{emailErrors.identifier.message}</p>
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
                {t('sending')}
              </span>
            ) : (
              t('sendResetLink') || 'Send Code'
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
  }

  // Render Code Step
  return (
    <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
      <div className="text-center">
        <div className="mx-auto flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full mb-4">
          <KeyRound className="w-8 h-8 text-blue-600 dark:text-blue-400" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Enter Verification Code
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Please enter the 6-digit code sent to your email.
        </p>
        {successMessage && !error && (
          <div className="p-3 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded mb-4 text-sm text-center">
            {successMessage}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmitCode(onCodeSubmit)} className="space-y-6">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <div>
          <label
            htmlFor="code"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >
            Verification Code
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <KeyRound className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </div>
            <input
              type="text"
              id="code"
              maxLength={6}
              {...registerCode('code')}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-center text-2xl tracking-widest rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
              placeholder="123456"
            />
          </div>
          {codeErrors.code && (
            <p className="mt-2 text-sm text-red-600">{codeErrors.code.message}</p>
          )}
        </div>

        <div className="flex flex-col space-y-3">
          <button
            type="submit"
            className="w-full text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
          >
            Verify Code
          </button>

          <button
            type="button"
            onClick={() => setStep('email')}
            className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
          >
            Resend Code / Change Email
          </button>
        </div>
      </form>
    </div>
  );
};

export default ForgotPasswordForm;
