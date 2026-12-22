import React, { useState } from 'react';
import { BookOpen, X, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { BlogPost } from '../types';

export const BlogPage: React.FC = () => {
  const { blogPosts, navigate } = useStore();
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  return (
    <main className="min-h-screen bg-[#F4F7FA] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-[#0284C7] text-xs font-bold uppercase">
            <BookOpen className="w-3.5 h-3.5" /> Style Journal
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
            Hijab Link UG Blog
          </h1>
          <p className="text-sm text-[#475569]">
            Modest styling guides, fabric care tips, and gift inspiration curated by our Jinja boutique.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blogPosts.map((post) => (
            <article
              key={post.id}
              className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-xs hover:shadow-md transition flex flex-col"
            >
              <div className="aspect-[16/10] bg-[#F1F5F9]">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="text-xs font-bold text-[#DC2626] uppercase mb-1.5">
                  {post.category} • {post.date} • {post.readTime}
                </div>
                <h2 className="text-lg font-bold text-[#0F172A] leading-snug mb-2">
                  {post.title}
                </h2>
                <p className="text-sm text-[#475569] leading-relaxed mb-4 flex-1">
                  {post.excerpt}
                </p>
                <button
                  type="button"
                  onClick={() => setActivePost(post)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0284C7] hover:underline cursor-pointer"
                >
                  Read Article <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="bg-[#0284C7] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-extrabold">Inspired by these looks?</h3>
            <p className="text-sm text-sky-100">Explore all 8 categories in our online boutique.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="px-6 py-3 rounded-lg bg-white text-[#0284C7] text-sm font-bold cursor-pointer"
          >
            Go to Shop
          </button>
        </div>
      </div>

      {activePost && (
        <div
          className="fixed inset-0 z-[70] bg-[#0F172A]/65 flex items-center justify-center p-4"
          onClick={() => setActivePost(null)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl p-6 sm:p-8 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePost(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-[#F1F5F9] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={activePost.image}
              alt={activePost.title}
              className="w-full h-64 object-cover object-top rounded-xl"
            />
            <div className="text-xs font-bold text-[#DC2626] uppercase">
              {activePost.category} • {activePost.date} • {activePost.readTime}
            </div>
            <h2 className="text-2xl font-extrabold text-[#0F172A]">{activePost.title}</h2>
            <div className="space-y-3 text-sm text-[#334155] leading-relaxed">
              {activePost.content.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
