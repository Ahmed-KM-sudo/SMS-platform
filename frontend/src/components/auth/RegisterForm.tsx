import React, { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { User, Lock, UserPlus, ArrowLeft } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useTranslation } from '../../hooks/useTranslation';

// Define the validation schema using Zod
const createRegisterSchema = (t: any) => z.object({
  nom_agent: z.string().min(2, t('fullNameMinLength')),
  identifiant: z.string().min(3, t('identifierMinLength')),
  password: z.string().min(8, t('passwordMinLength')),
  confirmPassword: z.string().min(1, t('confirmPasswordRequired')),
  role: z.enum(['agent', 'supervisor', 'admin'], {
    required_error: t('roleRequired'),
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: t('passwordsNotMatch'),
  path: ["confirmPassword"],
});

// Infer the type from the schema
type RegisterFormInputs = {
  nom_agent: string;
  identifiant: string;
  password: string;
  confirmPassword: string;
  role: 'agent' | 'supervisor' | 'admin';
};

const RegisterForm: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { t } = useTranslation();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterFormInputs>({
    resolver: zodResolver(createRegisterSchema(t)),
  });

  const onSubmit: SubmitHandler<RegisterFormInputs> = async (data) => {
    setIsSubmitting(true);
    try {
      await api.post('/auth/register', {
        nom_agent: data.nom_agent,
        identifiant: data.identifiant,
        password: data.password,
        role: data.role
      });

      toast.success(t('accountCreatedSuccess'));
      navigate('/login');
    } catch (error: any) {
      console.error('Registration failed', error);
      const errorMessage = error.response?.data?.detail || t('registrationFailed');
      toast.error(errorMessage);
      setError('root', {
        type: 'manual',
        message: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
      <div>
        <Link
          to="/login"
          className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          {t('backToLogin')}
        </Link>
        <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-white">
          {t('createAccount')}
        </h1>
        <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
          {t('registerSubtitle')}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {errors.root && (
          <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg dark:bg-red-900/20 dark:border-red-800">
            {errors.root.message}
          </div>
        )}

        {/* Full Name */}
        <div>
          <label
            htmlFor="nom_agent"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >
            {t('fullName')}
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <User className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </div>
            <input
              type="text"
              id="nom_agent"
              {...register('nom_agent')}
              className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
              placeholder={t('fullNamePlaceholder')}
            />
          </div>
          {errors.nom_agent && <p className="mt-1 text-sm text-red-600">{errors.nom_agent.message}</p>}
        </div>

        {/* Identifier (Login ID) */}
        <div>
          <label
            htmlFor="identifiant"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >
            {t('loginIdentifier')}
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <User className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </div>
            <input
              type="text"
              id="identifiant"
              {...register('identifiant')}
              className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
              placeholder={t('loginIdentifierPlaceholder')}
            />
          </div>
          {errors.identifiant && <p className="mt-1 text-sm text-red-600">{errors.identifiant.message}</p>}
        </div>

        {/* Role Selection */}
        <div>
          <label
            htmlFor="role"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >
            {t('role')}
          </label>
          <select
            id="role"
            {...register('role')}
            className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
          >
            <option value="">{t('selectRole')}</option>
            <option value="agent">
              {t('roleAgent')}
            </option>
            <option value="supervisor">
              {t('roleSupervisor')}
            </option>
            <option value="admin">
              {t('roleAdmin')}
            </option>
          </select>
          {errors.role && <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>}
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="password"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >
            {t('password')}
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
              placeholder={t('passwordPlaceholder')}
            />
          </div>
          {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
        </div>

        {/* Confirm Password */}
        <div>
          <label
            htmlFor="confirmPassword"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >
            {t('confirmPassword')}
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
              placeholder={t('passwordPlaceholder')}
            />
          </div>
          {errors.confirmPassword && <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex justify-center items-center text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800 disabled:opacity-50"
        >
          {isSubmitting ? (
            t('creatingAccount')
          ) : (
            <>
              <UserPlus className="w-5 h-5 mr-2" />
              {t('createAccountBtn')}
            </>
          )}
        </button>

        <div className="text-center text-sm text-gray-600 dark:text-gray-400">
          {t('alreadyHaveAccount')}{' '}
          <Link to="/login" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium">
            {t('loginHere')}
          </Link>
        </div>
      </form>
    </div>
  );
};

export default RegisterForm;
