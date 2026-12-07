import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageShell } from "@/components/portfolio/page-shell";
import { profile, writing } from "@/content/site";

type Params = Promise<{ slug: string }>;

const posts = writing.posts.filter((post) => post.slug && post.body);

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

export default async function PostPage({ params }: { params: Params }) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post?.body) notFound();

  return (
    <PageShell>
      <article className="pt-10">
        <Link
          href="/#writing"
          className="reveal inline-flex items-center gap-1.5 text-[0.85rem] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          All writing
        </Link>

        <header className="reveal mt-8" style={{ "--reveal-delay": "60ms" } as React.CSSProperties}>
          <p className="text-xs text-primary">
            {post.category}
            <span className="text-faint tabular-nums"> · {post.date}</span>
          </p>
          <h1 className="mt-2 text-[2rem] leading-[1.15] font-semibold tracking-[-0.02em] text-foreground sm:text-[2.4rem]">
            {post.title}
          </h1>
          <p className="mt-3 text-[0.9rem] text-faint">By {profile.name}</p>
        </header>

        <div
          className="reveal mt-10 space-y-5 text-[1.02rem] leading-[1.75] text-muted-foreground"
          style={{ "--reveal-delay": "120ms" } as React.CSSProperties}
        >
          {post.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </article>
    </PageShell>
  );
}
