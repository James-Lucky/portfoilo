"use client";

import { FiArrowUpRight } from "react-icons/fi";
import { usePortfolio } from "./Portfolio";
import { originalSite } from "@/lib/original-site";

export default function Contact() {
  const { site } = usePortfolio();
  const email = site.socials.email.trim() || originalSite.socials.email;

  return (
    <section id="contact" className="mx-auto max-w-5xl px-4 py-12">
      <a
        href={"mailto:" + email}
        className="group flex items-center justify-between gap-3 rounded-xl bg-[#222b3a] p-5 transition-all duration-300 hover:bg-[#263141] sm:p-8"
      >
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-slate-100 sm:text-xl">Connect Me</h2>
          <p className="mt-1 wrap-anywhere text-sm text-slate-400 sm:text-base">{email}</p>
        </div>
        <FiArrowUpRight aria-hidden="true" className="shrink-0 text-2xl text-blue-400 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
      </a>
    </section>
  );
}
