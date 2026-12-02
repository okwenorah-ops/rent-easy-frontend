import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, ChevronDown, Mail, MapPin, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import { sendContactMessage } from '../services/propertyService';
import { getErrorMessage } from '../services/api';

const faqs = [
  ['How do I contact a landlord?', 'Open any property and use the enquiry form. Your message is delivered to the landlord, who can reply by phone or email.'],
  ['Is it free to browse and enquire?', 'Yes. Searching, saving favourites and sending enquiries are free for tenants.'],
  ['How do I list my property?', 'Create a landlord account, add your property details and photos, and submit it. Our team reviews it before it goes live.'],
  ['Why is my listing pending?', 'Every new or edited listing is reviewed by an administrator. You can see its approval status in your landlord dashboard.'],
  ['I forgot my password. What should I do?', 'Send us a message using the form on this page with the email you registered with, and we will help you regain access.'],
];

interface ContactFormValues {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}

export default function Contact() {
  const [params] = useSearchParams();
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ContactFormValues>({
    defaultValues: { fullName: '', email: '', subject: params.get('subject') || '', message: '' },
  });

  const onSubmit = async (values: ContactFormValues) => {
    try {
      const res = await sendContactMessage(values);
      toast.success(res.message);
      setSent(true);
      reset();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const cls = (n: keyof ContactFormValues) => `input ${errors[n] ? 'input-error' : ''}`;
  const err = (n: keyof ContactFormValues) => errors[n] && <p className="field-error">{errors[n].message}</p>;

  return (
    <>
      <section className="bg-white">
        <div className="container-page py-14 sm:py-16">
          <h1 className="text-3xl sm:text-4xl">Contact us</h1>
          <p className="mt-3 max-w-xl text-muted">Questions about a listing, your account or how RentEasy works? Send us a message and we'll reply within one working day.</p>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="card p-6 sm:p-8">
            {sent ? (
              <div className="flex flex-col items-center py-12 text-center">
                <CheckCircle2 size={44} className="text-primary" />
                <h2 className="mt-4 text-xl">Message sent</h2>
                <p className="mt-2 max-w-sm text-sm text-muted">Thanks for reaching out. We'll reply to the email address you provided.</p>
                <button className="btn-outline mt-6" onClick={() => setSent(false)}>Send another message</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="c-name">Full name</label>
                  <input id="c-name" className={cls('fullName')} {...register('fullName', { required: 'Enter your full name.', minLength: { value: 2, message: 'Name is too short.' } })} />
                  {err('fullName')}
                </div>
                <div>
                  <label className="label" htmlFor="c-email">Email</label>
                  <input id="c-email" type="email" className={cls('email')} {...register('email', { required: 'Enter your email address.', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' } })} />
                  {err('email')}
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="c-subject">Subject</label>
                  <input id="c-subject" className={cls('subject')} {...register('subject', { required: 'Enter a subject.', minLength: { value: 3, message: 'Subject is too short.' } })} />
                  {err('subject')}
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="c-msg">Message</label>
                  <textarea id="c-msg" rows={6} className={cls('message')} {...register('message', { required: 'Write a message.', minLength: { value: 10, message: 'Message must be at least 10 characters.' } })} />
                  {err('message')}
                </div>
                <div className="sm:col-span-2">
                  <button type="submit" className="btn-primary btn-lg" disabled={isSubmitting}>{isSubmitting ? 'Sending…' : 'Send message'}</button>
                </div>
              </form>
            )}
          </div>

          <aside className="space-y-6">
            <div className="card space-y-5 p-6">
              <h2 className="text-lg">Our details</h2>
              {([[Mail, 'Email', 'hello@renteasy.com', 'mailto:hello@renteasy.com'], [Phone, 'Phone', '+234 800 000 0000', 'tel:+2348000000000'], [MapPin, 'Office', '24 Admiralty Way, Lekki Phase 1, Lagos', null]] as const).map(([Icon, label, value, href]) => (
                <div key={label} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"><Icon size={20} /></span>
                  <div>
                    <p className="text-xs text-muted">{label}</p>
                    {href ? <a href={href} className="text-sm font-medium hover:text-primary">{value}</a> : <p className="text-sm font-medium">{value}</p>}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>

      <section className="section bg-white pt-0 sm:pt-0">
        <div className="container-page max-w-3xl pt-16 sm:pt-20">
          <h2 className="mb-8 text-2xl">Frequently asked questions</h2>
          <div className="divide-y divide-line rounded-xl2 border border-line">
            {faqs.map(([q, a]) => (
              <details key={q} className="group px-6 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                  {q}<ChevronDown size={18} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
