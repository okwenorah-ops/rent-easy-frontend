import { useState, type MouseEvent } from 'react';
import { Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { addFavourite, removeFavourite } from '../services/propertyService';
import { getErrorMessage } from '../services/api';

interface Props {
  propertyId: string;
  initial?: boolean;
  onChange?: (saved: boolean) => void;
  className?: string;
}

export default function FavouriteButton({ propertyId, initial = false, onChange, className = '' }: Props) {
  const [saved, setSaved] = useState(initial);
  const [busy, setBusy] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const toggle = async (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast('Log in as a tenant to save properties.');
      return navigate('/login', { state: { from: location.pathname + location.search } });
    }
    if (user.role !== 'TENANT') return toast.error('Only tenant accounts can save properties.');
    setBusy(true);
    const next = !saved;
    setSaved(next); // optimistic
    try {
      await (next ? addFavourite(propertyId) : removeFavourite(propertyId));
      toast.success(next ? 'Saved to favourites.' : 'Removed from favourites.');
      onChange?.(next);
    } catch (err) {
      setSaved(!next);
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <button type="button" onClick={toggle} disabled={busy} aria-pressed={saved}
      aria-label={saved ? 'Remove from favourites' : 'Save to favourites'}
      className={`flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-card transition-colors hover:bg-white ${className}`}>
      <Heart size={18} className={saved ? 'fill-primary text-primary' : 'text-ink/70'} />
    </button>
  );
}
