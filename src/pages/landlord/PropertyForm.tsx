import type { PaymentPeriod, PropertyImage, PropertyStatus } from '../../types';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ImagePlus, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/dashboard/PageHeader';
import { ErrorState, Spinner } from '../../components/States';
import useCategories from '../../hooks/useCategories';
import { useRequiredUser } from '../../context/AuthContext';
import api, { getErrorMessage } from '../../services/api';
import { fetchProperty } from '../../services/propertyService';
import { FALLBACK_IMAGE, imageUrl } from '../../utils/format';

const STATES = ['Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara'];
const COMMON_AMENITIES = ['Air Conditioning', 'Wi-Fi', 'Parking Space', '24/7 Security', 'Generator', 'Borehole Water', 'Fitted Kitchen', 'CCTV', 'Swimming Pool', 'Gym', 'Balcony', 'Furnished', 'Prepaid Meter', 'Tiled Floors'];
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024;
const MAX_NEW = 8;
const MAX_TOTAL = 12;

interface PropertyFormValues {
  title: string;
  description: string;
  propertyType: string;
  price: number | string;
  paymentPeriod: PaymentPeriod;
  state: string;
  city: string;
  area: string;
  address: string;
  bedrooms: number;
  bathrooms: number;
  toilets: number;
}
interface NewFile {
  file: File;
  preview: string;
}

const EMPTY: PropertyFormValues = {
  title: '', description: '', propertyType: '', price: '', paymentPeriod: 'YEARLY', state: '', city: '', area: '', address: '',
  bedrooms: 1, bathrooms: 1, toilets: 1,
};

export default function PropertyForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const user = useRequiredUser();
  const categories = useCategories();
  const fileInput = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState('');
  const [existing, setExisting] = useState<PropertyImage[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [files, setFiles] = useState<NewFile[]>([]);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [customAmenity, setCustomAmenity] = useState('');
  const [wasStatus, setWasStatus] = useState<PropertyStatus | null>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<PropertyFormValues>({ defaultValues: EMPTY });

  useEffect(() => {
    if (!editing) return;
    fetchProperty(id as string)
      .then((p) => {
        if (p.landlordId !== user.id) { setLoadError('You can only edit your own properties.'); return; }
        reset({
          title: p.title, description: p.description, propertyType: p.propertyType, price: p.price, paymentPeriod: p.paymentPeriod,
          state: p.state, city: p.city, area: p.area, address: p.address, bedrooms: p.bedrooms, bathrooms: p.bathrooms, toilets: p.toilets,
        });
        setExisting(p.images); setAmenities(p.amenities); setWasStatus(p.status);
      })
      .catch((e) => setLoadError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Release preview object URLs on unmount
  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.preview)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const keptCount = existing.filter((i) => !removed.includes(i.id)).length;

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    const accepted: NewFile[] = [];
    for (const f of incoming) {
      if (!ALLOWED.includes(f.type)) { toast.error(`${f.name}: only JPG, PNG or WEBP images are allowed.`); continue; }
      if (f.size > MAX_SIZE) { toast.error(`${f.name} is larger than 5MB.`); continue; }
      accepted.push({ file: f, preview: URL.createObjectURL(f) });
    }
    setFiles((cur) => {
      const room = Math.min(MAX_NEW - cur.length, MAX_TOTAL - keptCount - cur.length);
      if (accepted.length > room) {
        toast.error(`You can add up to ${MAX_NEW} new photos at a time and ${MAX_TOTAL} in total.`);
        accepted.slice(Math.max(room, 0)).forEach((a) => URL.revokeObjectURL(a.preview));
      }
      return [...cur, ...accepted.slice(0, Math.max(room, 0))];
    });
    if (fileInput.current) fileInput.current.value = '';
  };
  const removeNew = (i: number) => setFiles((cur) => { URL.revokeObjectURL(cur[i].preview); return cur.filter((_, x) => x !== i); });
  const toggleExisting = (imgId: string) => setRemoved((r) => (r.includes(imgId) ? r.filter((x) => x !== imgId) : [...r, imgId]));

  const toggleAmenity = (a: string) => setAmenities((cur) => (cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a]));
  const addCustom = () => {
    const v = customAmenity.trim();
    if (!v) return;
    if (!amenities.some((a) => a.toLowerCase() === v.toLowerCase())) setAmenities((c) => [...c, v]);
    setCustomAmenity('');
  };

  const onSubmit = async (values: PropertyFormValues) => {
    if (keptCount + files.length < 1) return toast.error('Add at least one property photo.');
    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => fd.append(k, String(v)));
    fd.append('amenities', JSON.stringify(amenities));
    if (editing) fd.append('removeImageIds', JSON.stringify(removed));
    files.forEach((f) => fd.append('images', f.file));
    try {
      const res = editing ? await api.put(`/properties/${id}`, fd) : await api.post('/properties', fd);
      toast.success(res.data.message);
      navigate('/landlord/properties');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner />;
  if (loadError) return <ErrorState message={loadError} />;

  const cls = (n: keyof PropertyFormValues) => `input ${errors[n] ? 'input-error' : ''}`;
  const err = (n: keyof PropertyFormValues) => errors[n] && <p className="field-error">{errors[n].message}</p>;
  const num = (label: string, name: 'bedrooms' | 'bathrooms' | 'toilets', min = 0) => (
    <div>
      <label className="label" htmlFor={`f-${name}`}>{label}</label>
      <input id={`f-${name}`} type="number" min={min} className={cls(name)}
        {...register(name, { required: 'Required.', min: { value: min, message: `Minimum is ${min}.` }, max: { value: 50, message: 'Maximum is 50.' } })} />
      {err(name)}
    </div>
  );

  return (
    <>
      <PageHeader title={editing ? 'Edit property' : 'Add new property'}
        subtitle={editing ? 'Changes to details or photos send the listing for re-approval.' : 'New listings are reviewed by our team before they go live.'}
        action={<Link to="/landlord/properties" className="btn-outline">Cancel</Link>} />

      {editing && wasStatus === 'REJECTED' && (
        <p className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">This listing was rejected. Update the details and save to resubmit it for review.</p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
        <section className="card space-y-5 p-6 sm:p-8">
          <h2 className="text-lg">Basic details</h2>
          <div>
            <label className="label" htmlFor="f-title">Property title</label>
            <input id="f-title" className={cls('title')} placeholder="e.g. Modern 3 bedroom apartment in Lekki"
              {...register('title', { required: 'Enter a title.', minLength: { value: 5, message: 'Title must be at least 5 characters.' }, maxLength: { value: 120, message: 'Title is too long.' } })} />
            {err('title')}
          </div>
          <div>
            <label className="label" htmlFor="f-desc">Description</label>
            <textarea id="f-desc" rows={6} className={cls('description')} placeholder="Describe the property, the neighbourhood and any rules."
              {...register('description', { required: 'Enter a description.', minLength: { value: 20, message: 'Description must be at least 20 characters.' } })} />
            {err('description')}
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="f-type">Property type</label>
              <select id="f-type" className={cls('propertyType')} {...register('propertyType', { required: 'Choose a property type.' })}>
                <option value="">Select type</option>
                {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              {err('propertyType')}
            </div>
            <div>
              <label className="label" htmlFor="f-price">Rental price (₦)</label>
              <input id="f-price" type="number" min="1" className={cls('price')} {...register('price', { required: 'Enter the rent.', min: { value: 1, message: 'Price must be greater than 0.' } })} />
              {err('price')}
            </div>
            <div>
              <label className="label" htmlFor="f-period">Payment period</label>
              <select id="f-period" className={cls('paymentPeriod')} {...register('paymentPeriod', { required: true })}>
                <option value="YEARLY">Per year</option><option value="MONTHLY">Per month</option>
              </select>
            </div>
          </div>
        </section>

        <section className="card space-y-5 p-6 sm:p-8">
          <h2 className="text-lg">Location</h2>
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="f-state">State</label>
              <input id="f-state" list="ng-states" className={cls('state')} {...register('state', { required: 'Enter the state.' })} />
              <datalist id="ng-states">{STATES.map((s) => <option key={s} value={s} />)}</datalist>
              {err('state')}
            </div>
            <div>
              <label className="label" htmlFor="f-city">City</label>
              <input id="f-city" className={cls('city')} {...register('city', { required: 'Enter the city.' })} />
              {err('city')}
            </div>
            <div>
              <label className="label" htmlFor="f-area">Area or neighbourhood</label>
              <input id="f-area" className={cls('area')} {...register('area', { required: 'Enter the area.' })} />
              {err('area')}
            </div>
          </div>
          <div>
            <label className="label" htmlFor="f-address">Full address</label>
            <input id="f-address" className={cls('address')} {...register('address', { required: 'Enter the address.', minLength: { value: 5, message: 'Address is too short.' } })} />
            {err('address')}
          </div>
        </section>

        <section className="card space-y-5 p-6 sm:p-8">
          <h2 className="text-lg">Rooms and amenities</h2>
          <div className="grid gap-5 sm:grid-cols-3">{num('Bedrooms', 'bedrooms')}{num('Bathrooms', 'bathrooms')}{num('Toilets', 'toilets')}</div>
          <div>
            <p className="label">Amenities</p>
            <div className="flex flex-wrap gap-2">
              {[...COMMON_AMENITIES, ...amenities.filter((a) => !COMMON_AMENITIES.includes(a))].map((a) => (
                <button type="button" key={a} onClick={() => toggleAmenity(a)} aria-pressed={amenities.includes(a)}
                  className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${amenities.includes(a) ? 'border-primary bg-primary text-white' : 'border-line bg-white hover:border-primary'}`}>{a}</button>
              ))}
            </div>
            <div className="mt-4 flex max-w-sm gap-2">
              <input className="input" placeholder="Add another amenity" value={customAmenity} onChange={(e) => setCustomAmenity(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } }} aria-label="Custom amenity" />
              <button type="button" className="btn-outline" onClick={addCustom}><Plus size={16} /> Add</button>
            </div>
          </div>
        </section>

        <section className="card space-y-5 p-6 sm:p-8">
          <div>
            <h2 className="text-lg">Photos</h2>
            <p className="mt-1 text-sm text-muted">JPG, PNG or WEBP, up to 5MB each. The first photo is the cover image.</p>
          </div>

          {(existing.length > 0 || files.length > 0) && (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {existing.map((img) => {
                const gone = removed.includes(img.id);
                return (
                  <li key={img.id} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-line">
                    <img src={imageUrl(img.imageUrl)} alt="" onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }} className={`h-full w-full object-cover ${gone ? 'opacity-30' : ''}`} />
                    <button type="button" onClick={() => toggleExisting(img.id)} className="absolute right-2 top-2 rounded-full bg-white px-3 py-1 text-xs font-medium shadow-card hover:bg-canvas">
                      {gone ? 'Undo' : 'Remove'}
                    </button>
                  </li>
                );
              })}
              {files.map((f, i) => (
                <li key={f.preview} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-line">
                  <img src={f.preview} alt="" className="h-full w-full object-cover" />
                  <span className="badge absolute bottom-2 left-2 bg-white/95 text-primary">New</span>
                  <button type="button" onClick={() => removeNew(i)} aria-label="Remove photo" className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-card hover:bg-canvas"><X size={16} /></button>
                </li>
              ))}
            </ul>
          )}

          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-sage px-6 py-10 text-center transition-colors hover:border-primary hover:bg-primary-soft/50">
            <ImagePlus size={28} className="text-primary" />
            <span className="text-sm font-medium">Choose photos to upload</span>
            <span className="text-xs text-muted">{keptCount + files.length} of {MAX_TOTAL} photos added</span>
            <input ref={fileInput} type="file" accept={ALLOWED.join(',')} multiple className="sr-only" onChange={(e) => addFiles(e.target.files)} />
          </label>
        </section>

        <div className="flex justify-end gap-3">
          <Link to="/landlord/properties" className="btn-outline btn-lg">Cancel</Link>
          <button type="submit" className="btn-primary btn-lg" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : editing ? 'Save changes' : 'Submit for approval'}
          </button>
        </div>
      </form>
    </>
  );
}
