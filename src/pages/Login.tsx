import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import Logo from '../components/Logo';
import { dashboardPath } from '../utils/roles';

interface LoginValues {
  email: string;
  password: string;
  remember: boolean;
}

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({ defaultValues: { email: '', password: '', remember: false } });

  if (user) return <Navigate to={location.state?.from || dashboardPath(user.role)} replace />;

  const onSubmit = async (values: LoginValues) => {
    setServerError('');
    try {
      const u = await login(values);
      toast.success(`Welcome back, ${u.fullName.split(' ')[0]}.`);
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  const cls = (n: 'email' | 'password') => `input ${errors[n] ? 'input-error' : ''}`;

  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <img src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1400&q=80" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
        <p className="absolute bottom-12 left-12 max-w-sm text-2xl font-semibold leading-snug text-white">Good homes are easier to find when everything is in one place.</p>
      </div>

      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden"><Logo /></div>
          <h1 className="mt-6 text-3xl lg:mt-0">Log in</h1>
          <p className="mt-2 text-muted">Welcome back. Enter your details to continue.</p>

          {serverError && <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{serverError}</div>}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
            <div>
              <label className="label" htmlFor="l-email">Email</label>
              <input id="l-email" type="email" autoComplete="email" className={cls('email')}
                {...register('email', { required: 'Enter your email address.', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' } })} />
              {errors.email && <p className="field-error">{errors.email.message}</p>}
            </div>
            <div>
              <label className="label" htmlFor="l-pass">Password</label>
              <input id="l-pass" type="password" autoComplete="current-password" className={cls('password')} {...register('password', { required: 'Enter your password.' })} />
              {errors.password && <p className="field-error">{errors.password.message}</p>}
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" className="h-4 w-4 rounded border-line accent-primary" {...register('remember')} /> Remember me
              </label>
              <Link to="/contact?subject=Password%20reset%20help" className="font-medium text-primary hover:underline">Forgot password?</Link>
            </div>
            <button type="submit" className="btn-primary btn-lg w-full" disabled={isSubmitting}>{isSubmitting ? 'Logging in…' : 'Log in'}</button>
          </form>

          <p className="mt-8 text-center text-sm text-muted">New to RentEasy? <Link to="/register" className="font-medium text-primary hover:underline">Create an account</Link></p>
        </div>
      </div>
    </div>
  );
}
