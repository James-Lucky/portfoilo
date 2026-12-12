"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { IWebsiteCMSData } from "@/types/PagesTypes";

export interface Article {
  title: string;
  slug: string;
  category: string;
  excerpt: string;
}

interface Content {
  site: IWebsiteCMSData;
  articles: Article[];
}
const Context = createContext<(Content & {links: {id:string;label:string}[]}) | null>(null);

export function usePortfolio() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing portfolio data");
  return value;
}

export default function Portfolio({site, articles, children}: Content & {children: ReactNode}) {
  const links = [
    {id:"about", label:"About", visible:true},
    {id:"skills", label:"Skills", visible:site.skills.length},
    {id:"education", label:"Education", visible:site.education.length},
    {id:"certification", label:"Certifications", visible:site.certifications.length},
    {id:"experience", label:"Experience", visible:site.experiences.length},
    {id:"projects", label:"Projects", visible:site.projects.length},
    {id:"blog", label:"Blog", visible:articles.length},
    {id:"contact", label:"Contact", visible:true},
  ].filter(link => link.visible);
  return <Context.Provider value={{site,articles,links}}>{children}</Context.Provider>;
}
