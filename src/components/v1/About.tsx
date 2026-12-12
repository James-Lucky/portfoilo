"use client";
import { usePortfolio } from "./Portfolio";
import React from "react";
import { FiArrowUpRight } from "react-icons/fi";

const About = () => {
  const {site:{profile}} = usePortfolio();
  const experiences = profile.stats.filter(item => item.value || item.label);

  return (
    <div className="w-full relative z-20 overflow-hidden">
      <section className="max-w-5xl mx-auto text-gray-300 leading-relaxed px-5 sm:px-8 pt-12 lg:pt-15 pb-12 space-y-10">
        
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl lg:text-3xl font-bold text-blue-300">
            {profile.fullName}
          </h1>

          {profile.resumeUrl && <a
            href={profile.resumeUrl}
            className="group inline-flex items-center gap-2 text-blue-300 hover:text-blue-400 transition-all duration-200 text-lg sm:text-xl font-semibold"
          >
            Resume
            <FiArrowUpRight className="text-2xl sm:text-3xl lg:text-4xl transform transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
          </a>}
        </div>

        {profile.roleTitle && <p className="text-xl font-medium text-blue-200">{profile.roleTitle}</p>}
        {[profile.bioParagraphOne, profile.bioParagraphTwo].map((text, i) => text && (
          <p key={i} className="whitespace-pre-line text-base sm:text-lg leading-relaxed tracking-wide text-gray-300">{text}</p>
        ))}

        {experiences.length > 0 &&
        <div className="pt-3">
          <h2 className="text-2xl sm:text-3xl lg:text-3xl font-bold text-blue-300 mb-8">
            Experience
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {experiences.map((item, index) => (
              <div
                key={index}
                className=" border border-blue-400/20 rounded-xl p-3 sm:p-6 text-center hover:border-blue-400/40 transition"
              >
                <p className="text-3xl sm:text-4xl font-bold text-blue-300">
                  {item.value}
                </p>

                <p className="text-sm sm:text-base mt-2 text-gray-400">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>}

      </section>
    </div>
  );
};

export default About;