import { useEffect, useState } from "react";
import { message } from "@/services/request";

export function useResource<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [loading,setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true;
    async function fetchData() {
      try {
        const result = await load();
        if (active) { setData(result); setError(""); }
      } catch (reason) {
        if (active) setError(message(reason));
      } finally {
        if (active) setLoading(false);
      }
    }
    void fetchData();
    return () => { active = false; };
  }, [load, version]);
  return { data, setData, error, loading, reload: () => { setLoading(true); setError(""); setVersion(v => v + 1); } };
}
