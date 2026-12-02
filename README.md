# RentEasy frontend (React + TypeScript + Vite)

```bash
npm install
npm run dev         # http://localhost:5173 (backend must run on :5000)
npm run typecheck   # strict TypeScript check, no emit
npm run build       # typecheck + production build
```

`VITE_API_URL` in `.env` points at the API (default `http://localhost:5000/api`).

## Structure
- `src/types/` shared domain types (User, Property, Enquiry, dashboard payloads)
- `src/services/` typed axios client and API helpers
- `src/context/` AuthContext (`useAuth`, `useRequiredUser`)
- `src/hooks/` `usePaginated<T>`, `useProperties`, `useCategories`
- `src/components/`, `src/layouts/`, `src/pages/` UI
