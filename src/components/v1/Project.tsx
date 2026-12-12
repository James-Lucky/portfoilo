"use client";

import { usePortfolio } from "./Portfolio";
import {track} from "./Track";
import React, { useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const ITEMS_PER_PAGE = 4;

const Project = () => {
  const [currentPage, setCurrentPage] = useState(0);

  const {site:{projects: sortedProjects}} = usePortfolio();

  const totalPages = Math.ceil(
    sortedProjects.length / ITEMS_PER_PAGE
  );

  const startIndex = currentPage * ITEMS_PER_PAGE;

  const currentProjects = sortedProjects.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  /* NEXT PAGE */

  const nextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  /* PREVIOUS PAGE */

  const prevPage = () => {
    if (currentPage > 0) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  return (
    <section className="py-12 px-4">
      <div className="max-w-5xl mx-auto">

        {/* ---------- Heading ---------- */}

        <h2 className="text-2xl sm:text-3xl font-bold text-blue-300 mb-10">
          Projects
        </h2>

        {/* ---------- Project Cards ---------- */}

        <div className="space-y-8">
          {currentProjects.map((proj) => (
            <div key={proj.id}>
            <a
              onClick={() => track("project",proj.id)}
              href={proj.liveUrl || proj.githubUrl || undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col md:flex-row items-start rounded-xl
              bg-[#222b3a] hover:bg-[#263141]
              transition-all duration-300 p-6 shadow-xl hover:scale-[1.02]"
            >
              {/* ---------- Project Image ---------- */}

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                loading="lazy" decoding="async" src={proj.imageUrl || undefined}
                alt={proj.title}
                className="w-[230px] h-[130px] object-cover rounded-md
                mb-4 md:mb-0 md:mr-8 border border-[#2e3a50]"
                style={{ aspectRatio: "16/9" }}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />

              {/* ---------- Project Information ---------- */}

              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <div className="text-xl font-semibold text-blue-300">
                    {proj.title}
                  </div>

                  <span className="text-xs text-gray-400">
                    {proj.date}
                  </span>
                </div>

                <p className="text-[#d0d7de] mb-3 leading-relaxed">
                  {proj.description}
                </p>

                {/* ---------- Technologies ---------- */}

                <div className="flex flex-wrap gap-2">
                  {proj.technologies.map((tag) => (
                    <span
                      key={tag}
                      className="bg-[#151a23] text-blue-300 px-2 py-1 rounded text-xs font-mono"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </a>
            {proj.liveUrl && proj.githubUrl && (
              <a onClick={() => track("project",proj.id)} href={proj.githubUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-blue-300 hover:underline">View source on GitHub</a>
            )}
            </div>
          ))}
        </div>

        {/* ---------- Pagination ---------- */}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-6 mt-10">

            {/* Previous */}

            <button
              onClick={prevPage}
              disabled={currentPage === 0}
              aria-label="Previous page"
              className="text-blue-400 disabled:opacity-30 transition-opacity"
            >
              <FiChevronLeft size={24} />
            </button>

            {/* Page Dots */}

            <div className="flex gap-3">
              {Array.from({ length: totalPages }).map(
                (_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentPage(index)}
                    aria-label={`Go to page ${index + 1}`}
                    className={`w-3 h-3 rounded-full transition-all duration-300
                      ${
                        currentPage === index
                          ? "bg-blue-400 scale-125"
                          : "bg-gray-500"
                      }`}
                  />
                )
              )}
            </div>

            {/* Next */}

            <button
              onClick={nextPage}
              disabled={currentPage === totalPages - 1}
              aria-label="Next page"
              className="text-blue-400 disabled:opacity-30 transition-opacity"
            >
              <FiChevronRight size={24} />
            </button>
          </div>
        )}
      </div>

    </section>
  );
};

export default Project;