import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { sendEnquiry } from '../services/propertyService';
import { getErrorMessage } from '../services/api';

interface FormValues {
  fullName: string;
  email: string;
  phone: string;
  message: string;
}

export default function EnquiryForm({ propertyId, propertyTitle }: { propertyId: string; propertyTitle: string }) {
  const { user } = useAuth();
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    defaultValues: {
      fullName: user?.fullName || '', email: user?.email || '', phone: user?.phone || '',
      message: `Hello, I'm interested in "${propertyTitle}". Is it still available for viewing?`,
    },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await sendEnquiry({ ...values, propertyId });
      setSent(true);
      toast.success('Enquiry sent.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center py-10 text-center">
        <CheckCircle2 size={44} className="text-primary" />
        <h3 className="mt-4 text-lg">Enquiry sent</h3>
        <p className="mt-2 max-w-sm text-sm text-muted">The landlord has your details and will get back to you. You can send another message if you like.</p>
        <button className="btn-outline mt-6" onClick={() => { reset(); setSent(false); }}>Send another enquiry</button>
      </div>
    );
  }

  const err = (n: keyof FormValues) => errors[n] && <p className="field-error">{errors[n].message}</p>;
  const cls = (n: keyof FormValues) => `input ${errors[n] ? 'input-error' : ''}`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 sm:grid-cols-2">
      <div>
        <label className="label" htmlFor="e-name">Full name</label>
        <input id="e-name" className={cls('fullName')} {...register('fullName', { required: 'Enter your full name.', minLength: { value: 2, message: 'Name is too short.' } })} />
        {err('fullName')}
      </div>
      <div>
        <label className="label" htmlFor="e-email">Email</label>
        <input id="e-email" type="email" className={cls('email')} {...register('email', { required: 'Enter your email address.', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' } })} />
        {err('email')}
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="e-phone">Phone number</label>
        <input id="e-phone" type="tel" className={cls('phone')} placeholder="+234 800 000 0000"
          {...register('phone', { required: 'Enter your phone number.', pattern: { value: /^\+?[0-9\s-]{7,15}$/, message: 'Enter a valid phone number.' } })} />
        {err('phone')}
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="e-msg">Message</label>
        <textarea id="e-msg" rows={5} className={cls('message')} {...register('message', { required: 'Write a message.', minLength: { value: 10, message: 'Message must be at least 10 characters.' } })} />
        {err('message')}
      </div>
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary btn-lg w-full sm:w-auto" disabled={isSubmitting}>{isSubmitting ? 'Sending…' : 'Send enquiry'}</button>
      </div>
    </form>
  );
}
