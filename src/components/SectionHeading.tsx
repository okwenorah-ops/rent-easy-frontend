import type { ReactNode } from 'react';

interface Props {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  align?: 'left' | 'center';
}

export default function SectionHeading({ title, subtitle, action, align = 'left' }: Props) {
  return (
    <div className={`mb-10 flex flex-wrap items-end justify-between gap-4 ${align === 'center' ? 'justify-center text-center' : ''}`}>
      <div className={align === 'center' ? 'mx-auto max-w-2xl' : 'max-w-2xl'}>
        <h2 className="text-2xl sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-3 leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
