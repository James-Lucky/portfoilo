import { cleanArticle } from "@/lib/article-html";
import { cache } from "react";
import { pageMeta } from "@/lib/seo";
import Track from "@/components/v1/Track";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import sanitizeHtml from "sanitize-html";
import Blog from "@/models/Blog.model";
import { connectToDatabase } from "@/lib/db";
import { safeUrl } from "@/lib/public-site";

export const dynamic = "force-dynamic";

export default async function ArticlePage({params}: {params:Promise<{slug:string}>}) {
  const {slug} = await params;
  const article = await published(slug);
  if (!article) notFound();
  const cover = safeUrl(article.featuredImage);
  const html = cleanArticle(article.content);
  return (
    <main className="min-h-screen bg-[#090d16] px-6 py-16 text-slate-300">
      <Track slug={slug}/>
      <article className="mx-auto max-w-3xl wrap-anywhere">
        <Link className="text-blue-300 hover:underline" href="/#blog">← All articles</Link>
        <p className="mt-12 text-sm text-blue-300">{article.category}</p>
        <h1 className="my-5 text-3xl font-bold leading-tight text-white sm:text-5xl">{article.title}</h1>
        {article.excerpt && <p className="mb-8 text-lg">{article.excerpt}</p>}
        {cover && <Image unoptimized src={cover} alt="" width={1200} height={675} className="my-8 h-auto w-full rounded-xl"/>}
        <div className="ql-editor mt-8 !p-0 !text-lg !leading-relaxed [&_a]:text-blue-300 [&_a]:underline [&_img]:max-w-full [&_pre]:overflow-auto"
          dangerouslySetInnerHTML={{__html:html}}/>
      </article>
    </main>
  );
}

const published = cache(async (slug:string)=>{
  await connectToDatabase();
  return Blog.findOne({slug,status:"published"});
});

export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
  const {slug} = await params;
  const post = await published(slug);
  if (!post) notFound();
  return pageMeta(post.title,post.excerpt || sanitizeHtml(post.content,{allowedTags:[]}),
    "/blog/"+encodeURIComponent(slug),safeUrl(post.featuredImage));
}
