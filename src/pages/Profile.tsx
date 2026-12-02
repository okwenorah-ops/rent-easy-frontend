import type { User } from '../types';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import PageHeader from '../components/dashboard/PageHeader';
import { useAuth, useRequiredUser } from '../context/AuthContext';
import api, { getErrorMessage } from '../services/api';

interface ProfileValues {
  fullName: string;
  phone: string;
  currentPassword: string;
  newPassword: string;
}

export default function Profile() {
  const { setUser } = useAuth();
  const user = useRequiredUser();
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm<ProfileValues>({
    defaultValues: { fullName: user.fullName, phone: user.phone, currentPassword: '', newPassword: '' },
  });
  const newPassword = watch('newPassword');

  const onSubmit = async (v: ProfileValues) => {
    const payload: Record<string, string> = { fullName: v.fullName, phone: v.phone };
    if (v.newPassword) { payload.currentPassword = v.currentPassword; payload.newPassword = v.newPassword; }
    try {
      const { data } = await api.put<{ user: User }>('/auth/profile', payload);
      setUser(data.user);
      reset({ fullName: data.user.fullName, phone: data.user.phone, currentPassword: '', newPassword: '' });
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const cls = (n: keyof ProfileValues) => `input ${errors[n] ? 'input-error' : ''}`;
  const err = (n: keyof ProfileValues) => errors[n] && <p className="field-error">{errors[n].message}</p>;

  return (
    <>
      <PageHeader title="Profile" subtitle="Manage your personal details and password." />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="card max-w-2xl space-y-5 p-6 sm:p-8">
        <div>
          <label className="label" htmlFor="p-email">Email</label>
          <input id="p-email" className="input bg-canvas" value={user.email} disabled />
          <p className="mt-1.5 text-xs text-muted">Your email address can't be changed here.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="p-name">Full name</label>
            <input id="p-name" className={cls('fullName')} {...register('fullName', { required: 'Enter your full name.', minLength: { value: 2, message: 'Name is too short.' } })} />
            {err('fullName')}
          </div>
          <div>
            <label className="label" htmlFor="p-phone">Phone number</label>
            <input id="p-phone" type="tel" className={cls('phone')} {...register('phone', { required: 'Enter your phone number.', pattern: { value: /^\+?[0-9\s-]{7,15}$/, message: 'Enter a valid phone number.' } })} />
            {err('phone')}
          </div>
        </div>
        <fieldset className="space-y-5 border-t border-line pt-5">
          <legend className="mb-1 text-sm font-semibold">Change password <span className="font-normal text-muted">(optional)</span></legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="p-cur">Current password</label>
              <input id="p-cur" type="password" autoComplete="current-password" className={cls('currentPassword')}
                {...register('currentPassword', { validate: (v) => !newPassword || !!v || 'Enter your current password.' })} />
              {err('currentPassword')}
            </div>
            <div>
              <label className="label" htmlFor="p-new">New password</label>
              <input id="p-new" type="password" autoComplete="new-password" className={cls('newPassword')}
                {...register('newPassword', { validate: (v) => !v || (v.length >= 8 && /[A-Za-z]/.test(v) && /[0-9]/.test(v)) || 'Use 8+ characters with a letter and a number.' })} />
              {err('newPassword')}
            </div>
          </div>
        </fieldset>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save changes'}</button>
      </form>
    </>
  );
}
