import Link from "next/link";
import type { Post } from "@/types/portfolio";

export function WritingList({ posts }: { posts: Post[] }) {
  return (
    <ul className="-mx-3 -mt-2.5">
      {posts.map((post) => (
        <li key={post.title}>
          <PostLink
            post={post}
            className="group grid grid-cols-[1fr_auto] items-baseline gap-x-4 rounded-[var(--radius)] px-3 py-2.5 transition-colors duration-200 hover:bg-card/80 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span className="text-foreground transition-colors group-hover:text-primary">{post.title}</span>
            <span className="text-xs text-faint tabular-nums">{post.date}</span>
            <span className="col-span-2 mt-0.5 text-xs text-faint">{post.category}</span>
          </PostLink>
        </li>
      ))}
    </ul>
  );
}

/** Posts on this site open in place; Substack posts open in a new tab. */
function PostLink({ post, className, children }: { post: Post; className: string; children: React.ReactNode }) {
  if (post.slug) {
    return (
      <Link href={post.href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={post.href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}
