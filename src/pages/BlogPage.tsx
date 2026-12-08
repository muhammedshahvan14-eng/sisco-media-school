import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useRouter, useSeoMeta } from '../lib/router.tsx';
import { SmartImage } from '../components/SmartImage.tsx';
import type { BlogCategory, BlogPost } from '../types.ts';

interface BlogPageProps {
  blogs: BlogPost[];
  slug?: string;
}

const BLOG_CATEGORIES: Array<'All' | BlogCategory> = [
  'All',
  'AI Tools',
  'Digital Marketing',
  'Graphic Design',
  'Video Editing',
  'SEO',
  'Freelancing',
  'Career Guidance',
];

export function BlogPage({ blogs, slug }: BlogPageProps) {
  const { navigate } = useRouter();
  const [activeCategory, setActiveCategory] = useState<'All' | BlogCategory>('All');

  const activePost = slug ? blogs.find((b) => b.slug === slug) : undefined;

  useSeoMeta(
    activePost ? activePost.seoTitle : 'Vlog & Blog | Creative Media & AI Insights | SISCO MEDIA SCHOOL',
    activePost
      ? activePost.seoDescription
      : 'Articles and guides on AI Tools, Digital Marketing, Graphic Design, Video Editing, SEO, Freelancing, and Career Guidance.'
  );

  if (slug && !activePost) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#07152F]">Article Not Found</h1>
        <button
          type="button"
          onClick={() => navigate('/blog')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Blog</span>
        </button>
      </div>
    );
  }

  if (activePost) {
    const related = blogs
      .filter((b) => b.id !== activePost.id)
      .sort((a, b) => (a.category === activePost.category ? -1 : b.category === activePost.category ? 1 : 0))
      .slice(0, 3);

    return (
      <article className="bg-white py-12 lg:py-16">
        <div className="mx-auto max-w-[820px] px-4 sm:px-6 space-y-8">
          <button
            type="button"
            onClick={() => navigate('/blog')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#07152F]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to All Articles</span>
          </button>

          <header className="space-y-4">
            <p className="text-xs font-mono text-[#2563EB] font-semibold">
              {activePost.category} · {activePost.publishedAt} · {activePost.readTime}
            </p>
            <h1
              className="font-display text-3xl sm:text-4xl font-bold text-[#07152F] tracking-tight leading-tight"
              style={{ textWrap: 'balance' }}
            >
              {activePost.title}
            </h1>
            <p className="text-sm text-slate-500">
              By <span className="font-semibold text-[#07152F]">{activePost.author}</span>
            </p>
          </header>

          {activePost.featuredImage && (
            <div className="rounded-xl overflow-hidden border border-slate-200">
              <SmartImage
                src={activePost.featuredImage}
                alt={activePost.title}
                title={activePost.title}
                aspectClass="aspect-[16/9]"
              />
            </div>
          )}

          <div className="space-y-5 text-base text-slate-700 leading-[1.75]">
            <p className="text-lg font-medium text-[#07152F] leading-relaxed">
              {activePost.excerpt}
            </p>
            <hr className="border-slate-200" />
            {activePost.content.map((para, index) => (
              <p key={index}>{para}</p>
            ))}
          </div>

          {/* SEO Summary Metadata Box */}
          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-1.5">
            <p className="text-xs font-mono text-slate-500">ARTICLE SEO METADATA</p>
            <p className="text-sm font-semibold text-[#07152F]">{activePost.seoTitle}</p>
            <p className="text-xs text-slate-600">{activePost.seoDescription}</p>
          </div>

          {related.length > 0 && (
            <section className="pt-10 border-t border-slate-200 space-y-5">
              <h2 className="font-display text-xl font-bold text-[#07152F]">Related Articles</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {related.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(`/blog/${item.slug}`)}
                    className="text-left rounded-xl border border-slate-200 p-4 hover:border-slate-300 transition-colors space-y-2"
                  >
                    <p className="text-xs text-slate-500">
                      {item.category} · {item.publishedAt}
                    </p>
                    <p className="font-display text-sm font-bold text-[#07152F]">{item.title}</p>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    );
  }

  const filtered =
    activeCategory === 'All' ? blogs : blogs.filter((b) => b.category === activeCategory);

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-12 lg:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-mono text-[#2563EB] font-semibold">VLOG & EDITORIAL JOURNAL</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#07152F] tracking-tight">
            Insights on AI Tools, Marketing & Creative Craft
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Guides, breakdowns, and career guidance written by SISCO MEDIA SCHOOL faculty and
            studio leads.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter articles by category"
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-200/70 rounded-xl w-fit"
        >
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat}
              role="tab"
              aria-selected={activeCategory === cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeCategory === cat
                  ? 'bg-white text-[#07152F] shadow-xs'
                  : 'text-slate-600 hover:text-[#07152F]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => navigate(`/blog/${post.slug}`)}
              className="text-left rounded-xl border border-slate-200 bg-white overflow-hidden hover:border-slate-300 transition-colors flex flex-col justify-between group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <div>
                <SmartImage
                  src={post.featuredImage}
                  alt={post.title}
                  title={post.title}
                  subtitle={`${post.category} · ${post.readTime}`}
                  aspectClass="aspect-[4/3]"
                />
                <div className="p-6 space-y-2.5">
                  <p className="text-xs text-slate-500">
                    {post.category} <span aria-hidden="true">·</span> {post.publishedAt}{' '}
                    <span aria-hidden="true">·</span> {post.readTime}
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#07152F] group-hover:text-[#2563EB] transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
              </div>
              <div className="px-6 pb-5 flex items-center justify-between text-xs text-slate-500">
                <span>By {post.author}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB]">
                  Read Article <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
