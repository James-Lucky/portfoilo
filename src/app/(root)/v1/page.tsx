import { pageMeta } from "@/lib/seo";
import Background from "@/components/v1/Background";
import Sidebar from "@/components/v1/Sidebar";
import Hero from "@/components/v1/Hero";
import Portfolio from "@/components/v1/Portfolio";
import { loadPortfolio } from "@/lib/public-site";

export const dynamic = "force-dynamic";

export default async function Page() {
  const {site, articles} = await loadPortfolio();
  return (
    <Portfolio site={site} articles={articles}>
      <Background/>
      <Sidebar/>
      <Hero/>
    </Portfolio>
  );
}

export async function generateMetadata() {
  const {site:{profile}} = await loadPortfolio();
  return pageMeta((profile.fullName || "Lakki Ali")+" | "+(profile.roleTitle || "Portfolio"),
    profile.bioParagraphOne || "Software projects, experience and articles.", "/", profile.avatarUrl);
}
