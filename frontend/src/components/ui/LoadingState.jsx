import { LoaderCircle } from 'lucide-react';

/** Centered spinner shown while data is loading. */
export default function LoadingState({ message = 'Loading...' }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-16 text-slate-500">
      <LoaderCircle className="size-8 animate-spin text-indigo-600" aria-hidden="true" />
      <p className="text-sm">{message}</p>
    </div>
  );
}
