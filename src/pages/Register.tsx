import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Building2, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import { dashboardPath } from '../utils/roles';

const roles = [
  { value: 'TENANT', label: 'Tenant', hint: 'I am looking for a home', icon: Search },
  { value: 'LANDLORD', label: 'Landlord or agent', hint: 'I want to list properties', icon: Building2 },
];

interface RegisterValues {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: 'TENANT' | 'LANDLORD';
}

export default function Register() {
  const { user, register: registerUser } = useAuth();
  const [params] = useSearchParams();
  const [serverError, setServerError] = useState('');
  const initialRole: RegisterValues['role'] = params.get('role') === 'LANDLORD' ? 'LANDLORD' : 'TENANT';

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<RegisterValues>({
    defaultValues: { fullName: '', email: '', phone: '', password: '', confirmPassword: '', role: initialRole },
  });
  const role = watch('role');

  if (user) return <Navigate to={dashboardPath(user.role)} replace />;

  const onSubmit = async (values: RegisterValues) => {
    setServerError('');
    try {
      const u = await registerUser(values);
      toast.success(`Account created. Welcome, ${u.fullName.split(' ')[0]}.`);
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  const cls = (n: keyof RegisterValues) => `input ${errors[n] ? 'input-error' : ''}`;
  const err = (n: keyof RegisterValues) => errors[n] && <p className="field-error">{errors[n].message}</p>;

  return (
    <div className="container-page flex justify-center py-12 sm:py-16">
      <div className="w-full max-w-xl">
        <h1 className="text-3xl">Create your account</h1>
        <p className="mt-2 text-muted">Already registered? <Link to="/login" className="font-medium text-primary hover:underline">Log in</Link></p>

        {serverError && <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{serverError}</div>}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="card mt-8 space-y-5 p-6 sm:p-8">
          <fieldset>
            <legend className="label">I am a</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {roles.map((r) => (
                <label key={r.value} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${role === r.value ? 'border-primary bg-primary-soft' : 'border-line bg-white hover:border-sage'}`}>
                  <input type="radio" value={r.value} className="sr-only" {...register('role')} />
                  <r.icon size={20} className={role === r.value ? 'text-primary' : 'text-muted'} />
                  <span><span className="block text-sm font-semibold">{r.label}</span><span className="text-xs text-muted">{r.hint}</span></span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label className="label" htmlFor="r-name">Full name</label>
            <input id="r-name" autoComplete="name" className={cls('fullName')} {...register('fullName', { required: 'Enter your full name.', minLength: { value: 2, message: 'Name is too short.' } })} />
            {err('fullName')}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="r-email">Email</label>
              <input id="r-email" type="email" autoComplete="email" className={cls('email')} {...register('email', { required: 'Enter your email address.', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' } })} />
              {err('email')}
            </div>
            <div>
              <label className="label" htmlFor="r-phone">Phone number</label>
              <input id="r-phone" type="tel" autoComplete="tel" className={cls('phone')} placeholder="+234 800 000 0000"
                {...register('phone', { required: 'Enter your phone number.', pattern: { value: /^\+?[0-9\s-]{7,15}$/, message: 'Enter a valid phone number.' } })} />
              {err('phone')}
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="r-pass">Password</label>
              <input id="r-pass" type="password" autoComplete="new-password" className={cls('password')}
                {...register('password', {
                  required: 'Create a password.',
                  minLength: { value: 8, message: 'Use at least 8 characters.' },
                  validate: (v) => (/[A-Za-z]/.test(v) && /[0-9]/.test(v)) || 'Include at least one letter and one number.',
                })} />
              {err('password')}
            </div>
            <div>
              <label className="label" htmlFor="r-confirm">Confirm password</label>
              <input id="r-confirm" type="password" autoComplete="new-password" className={cls('confirmPassword')}
                {...register('confirmPassword', { required: 'Confirm your password.', validate: (v) => v === watch('password') || 'Passwords do not match.' })} />
              {err('confirmPassword')}
            </div>
          </div>
          <button type="submit" className="btn-primary btn-lg w-full" disabled={isSubmitting}>{isSubmitting ? 'Creating account…' : 'Create account'}</button>
        </form>
      </div>
    </div>
  );
}
