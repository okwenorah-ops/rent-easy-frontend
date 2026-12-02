import { useEffect, useState } from 'react';
import { fetchCategories } from '../services/propertyService';
import type { Category } from '../types';

let cache: Category[] | null = null;

export default function useCategories(): Category[] {
  const [categories, setCategories] = useState<Category[]>(cache || []);
  useEffect(() => {
    if (cache) return;
    fetchCategories().then((data) => { cache = data; setCategories(data); }).catch(() => {});
  }, []);
  return categories;
}
