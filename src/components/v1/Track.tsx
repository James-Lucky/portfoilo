"use client";
import { useEffect, useRef } from "react";

export function track(kind:"article"|"home"|"project",key="") {
  if (navigator.doNotTrack==="1" || navigator.webdriver) return;
  void fetch("/api/traffic",{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({kind,key}),keepalive:true}).catch(()=>{});
}
export default function Track({slug=""}:{slug?:string}) {
  const last = useRef<string | null>(null);
  useEffect(()=>{
    if (last.current===slug) return;
    last.current=slug;
    track(slug?"article":"home",slug);
  },[slug]);
  return null;
}
