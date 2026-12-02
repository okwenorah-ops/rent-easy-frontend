import { useEffect, useState } from 'react';
import { fetchProperties } from '../services/propertyService';
import { getErrorMessage } from '../services/api';
import type { Pagination, PropertySummary, QueryParams } from '../types';

interface State {
  data: PropertySummary[];
  pagination: Pagination | null;
  loading: boolean;
  error: string;
}

// Fetches a property list whenever the serialised params change
export default function useProperties(params: QueryParams): State {
  const [state, setState] = useState<State>({ data: [], pagination: null, loading: true, error: '' });
  const key = JSON.stringify(params);

  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true, error: '' }));
    fetchProperties(JSON.parse(key) as QueryParams)
      .then((res) => active && setState({ data: res.data, pagination: res.pagination, loading: false, error: '' }))
      .catch((err: unknown) => active && setState({ data: [], pagination: null, loading: false, error: getErrorMessage(err) }));
    return () => { active = false; };
  }, [key]);

  return state;
}
