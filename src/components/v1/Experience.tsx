"use client";
import { usePortfolio } from "./Portfolio";
import React from "react";

const ExperienceSection = () => {
  const {site:{experiences}} = usePortfolio();
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="space-y-12">
        <h2 className="text-2xl sm:text-3xl lg:text-3xl font-bold text-blue-300 mb-10">
          Experiences
        </h2>

        {experiences.map((exp, index) => (
          <a
            key={index}
            href={exp.companyUrl || undefined}
            target="_blank"
            rel="noopener noreferrer"
            className="block group hover:bg-slate-800/50 hover:shadow-lg transition-all duration-300 rounded-lg p-6 -mx-6 cursor-pointer"
          >
            {/* Top Section: Title + Period */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-200 group-hover:text-blue-400 transition-colors duration-200 flex items-center gap-2">
                {exp.role}
                {exp.company && (
                  <span className="text-slate-400">• {exp.company}</span>
                )}
                {exp.companyUrl && (
                  <svg
                    className="w-4 h-4 transition-transform group-hover:translate-x-1"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 111.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </h3>

              {/* Date on right side */}
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wide mt-1 sm:mt-0">
                {exp.duration}
              </p>
            </div>

            {/* Description */}
            <p className="text-slate-400 leading-relaxed mb-6 text-sm lg:text-base">
              {exp.description}
            </p>

            {/* Technologies */}
            {exp.technologies && exp.technologies.length > 0 && (
              <div>
                <div className="flex flex-wrap gap-2">
                  {exp.technologies.map((tech, techIndex) => (
                    <span
                      key={techIndex}
                      className="px-3 py-1 text-xs font-medium bg-indigo-400/10 text-indigo-300 rounded-full border border-indigo-400/20"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </a>
        ))}
      </div>
    </div>
  );
};

const Experience = () => {
  return (
    <div className="text-slate-300 relative overflow-hidden">
      <ExperienceSection />
    </div>
  );
};

export default Experience;
