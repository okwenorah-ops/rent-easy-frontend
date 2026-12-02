import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api';
import type { Pagination, Paginated, QueryParams } from '../types';

interface State<T> {
  data: T[];
  pagination: Pagination | null;
  loading: boolean;
  error: string;
}

const clean = (p: QueryParams): QueryParams => Object.fromEntries(Object.entries(p).filter(([, v]) => v !== '' && v != null));

// Generic hook for GET endpoints returning { data, pagination }
export default function usePaginated<T extends { id: string }>(path: string, params: QueryParams = {}) {
  const [state, setState] = useState<State<T>>({ data: [], pagination: null, loading: true, error: '' });
  const [tick, setTick] = useState(0);
  const key = JSON.stringify(params);

  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: '' }));
    api.get<Paginated<T>>(path, { params: clean(JSON.parse(key) as QueryParams) })
      .then((res) => live && setState({ data: res.data.data, pagination: res.data.pagination, loading: false, error: '' }))
      .catch((err: unknown) => live && setState({ data: [], pagination: null, loading: false, error: getErrorMessage(err) }));
    return () => { live = false; };
  }, [path, key, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const patchItem = useCallback((id: string, patch: Partial<T>) =>
    setState((s) => ({ ...s, data: s.data.map((x) => (x.id === id ? { ...x, ...patch } : x)) })), []);
  return { ...state, reload, patchItem };
}
