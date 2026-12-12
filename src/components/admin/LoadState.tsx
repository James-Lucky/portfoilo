import { Pending } from "./useAction";
export default function LoadState({ error, reload }: { error: string; reload: () => void }) {
  return <div role="status" className="p-8 text-center text-sm text-gray-600">
    {error || <Pending>Loading...</Pending>}
    {error && <button className="ml-3 underline" onClick={reload}>Retry</button>}
  </div>;
}
