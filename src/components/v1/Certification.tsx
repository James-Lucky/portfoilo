"use client";
import { usePortfolio } from "./Portfolio";
import React from "react";
import { FiArrowUpRight } from "react-icons/fi";

const CertificationSection = () => {
  const {site:{certifications: certificates}} = usePortfolio();
  if (!certificates.length) return null;
  // One extra set keeps the 1024px container filled throughout each loop.
  const copies = 1 + Math.ceil(1024 / (304 * certificates.length));
  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl sm:text-3xl lg:text-3xl font-bold text-blue-300">
          Certifications
        </h2>
      </div>

      <div className="certificate-window">
        <div className="certificate-track flex w-max py-4"
          style={{ animationDuration: (certificates.length * 7) + "s",
            "--step": (-100 / copies) + "%" } as React.CSSProperties}>
          {Array.from({length: copies}, (_, copy) => (
            <div key={copy} aria-hidden={copy > 0} className="certificate-set flex shrink-0 gap-6 pr-6">
                {certificates.map((cert) => (
                  <a
                    key={cert.id}
                    tabIndex={copy ? -1 : undefined}
                    href={cert.credentialUrl || undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group w-[280px] shrink-0 bg-[#222b3a] hover:bg-[#263141] border border-slate-700/50 hover:border-blue-500/50 transition-all duration-300 rounded-xl flex flex-col shadow-xl hover:-translate-y-1 relative overflow-hidden"
                  >
                    {/* Image Section */}
                    <div className="h-[160px] w-full overflow-hidden relative bg-slate-800/50">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        loading="lazy" decoding="async" src={cert.imageUrl || undefined}
                        alt={cert.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                      {/* Arrow Icon on Hover */}
                      <div className="absolute top-3 right-3 bg-slate-900/60 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <FiArrowUpRight className="text-white" />
                      </div>
                    </div>

                    {/* Text Content */}
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="text-lg font-semibold text-slate-200 mb-1 group-hover:text-blue-300 transition-colors">
                        {cert.title}
                      </h3>
                      <p className="text-sm text-blue-400 mb-3 font-medium">{cert.issuer}</p>
                      {cert.date && <div className="mt-auto">
                        <span className="text-xs font-mono text-slate-500 bg-slate-800/80 px-2 py-1 rounded">
                          {cert.date}
                        </span>
                      </div>}
                    </div>
                  </a>
                ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CertificationSection;
