export default function FilterTabs({ options, value, onChange }: { options: [string, string][]; value: string; onChange: (value: string) => void }) {
  return (
    <div className="mb-6 flex flex-wrap gap-2" role="tablist">
      {options.map(([val, label]) => (
        <button key={val} role="tab" aria-selected={value === val} onClick={() => onChange(val)}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${value === val ? 'bg-primary text-white' : 'border border-line bg-white text-ink hover:border-primary'}`}>
          {label}
        </button>
      ))}
    </div>
  );
}
