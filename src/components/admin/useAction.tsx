"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { LoaderCircle } from "lucide-react";
import { message } from "@/services/request";

export function Pending({children}: {children:string}) {
  return <span className="inline-flex items-center gap-2 align-middle">
    <LoaderCircle aria-hidden size={15} className="motion-safe:animate-spin"/>{children}
  </span>;
}

export function useAction() {
  const [pending, setPending] = useState("");
  const lock = useRef(false);

  async function run(key:string, loading:string, work:()=>Promise<string>) {
    if (lock.current) return false;
    lock.current = true;
    setPending(key);
    const id = toast.loading(loading);
    try {
      const success = await work();
      if (success) toast.success(success, {id});
      else toast.dismiss(id);
      return true;
    } catch (error) {
      toast.error(message(error), {id, duration:6500});
      return false;
    } finally {
      setPending("");
      lock.current = false;
    }
  }
  return { pending, busy: Boolean(pending), run };
}
