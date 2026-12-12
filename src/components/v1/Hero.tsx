"use client";

import Track from "./Track";
import Link from "next/link";
import About from "./About";
import Experience from "./Experience";
import Skill from "./Skill";
import Project from "./Project";
import Education from "./Education";
import Certification from "./Certification";
import Contact from "./Contact";
import { usePortfolio } from "./Portfolio";

export default function Hero() {
  const {site, articles} = usePortfolio();
  return (
    <main className="relative z-10 w-full lg:w-2/3 lg:ml-[33.333%] px-5 py-10 lg:p-10 text-gray-300 wrap-anywhere">
      <Track/>
      <section id="about"><About/></section>
      {!!site.skills.length && <section id="skills"><Skill/></section>}
      {!!site.education.length && <section id="education"><Education/></section>}
      {!!site.certifications.length && <section id="certification"><Certification/></section>}
      {!!site.experiences.length && <section id="experience"><Experience/></section>}
      {!!site.projects.length && <section id="projects"><Project/></section>}
      {!!articles.length && (
        <section id="blog" className="mx-auto max-w-5xl px-4 py-12">
          <h2 className="mb-8 text-3xl font-bold text-blue-300">Blog</h2>
          {articles.map(a => (
            <Link key={a.slug} href={"/blog/" + encodeURIComponent(a.slug)}
              className="mb-4 block rounded-xl bg-[#222b3a] p-6 hover:bg-[#263141]">
              <span className="text-sm text-blue-300">{a.category}</span>
              <h3 className="mt-2 text-xl font-semibold text-white">{a.title}</h3>
              {a.excerpt && <p className="mt-2 text-slate-300">{a.excerpt}</p>}
            </Link>
          ))}
        </section>
      )}
      <Contact/>
    </main>
  );
}
