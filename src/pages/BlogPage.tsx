import React, { useState, useMemo } from 'react';
import { BookOpen, X, ArrowRight, Clock, Calendar } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { BlogPost } from '../types';

export const BlogPage: React.FC = () => {
  const { blogPosts, navigate } = useStore();
  const [activePost, setActivePost] = useState<BlogPost | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(blogPosts.map((p) => p.category)))],
    [blogPosts]
  );

  const filteredPosts = useMemo(
    () =>
      selectedCategory === 'All'
        ? blogPosts
        : blogPosts.filter((p) => p.category === selectedCategory),
    [blogPosts, selectedCategory]
  );

  const leadPost = filteredPosts[0];
  const gridPosts = filteredPosts.slice(1);

  return (
    <main className="min-h-screen bg-[#F4F7FA] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Editorial Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-[#0284C7] text-xs font-bold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" /> Hijab Link Journal
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
            Modest Style, Fabric & Gift Guides
          </h1>
          <p className="text-sm text-[#475569]">
            Practical fashion inspiration, modest layering ideas, and boutique highlights from 65 Main Street, Jinja.
          </p>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-3">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#0284C7] text-white border-[#0284C7]'
                    : 'bg-white text-[#334155] border-[#E2E8F0] hover:border-[#0284C7]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Lead Article */}
        {leadPost && (
          <article className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto bg-[#F1F5F9] overflow-hidden">
              <img
                src={leadPost.image}
                alt={leadPost.title}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="px-2.5 py-0.5 rounded-full bg-[#DC2626] text-white font-bold uppercase text-[10px]">
                  Featured
                </span>
                <span className="font-bold text-[#0284C7] uppercase">{leadPost.category}</span>
                <span className="text-[#94A3B8] inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {leadPost.date}
                </span>
                <span className="text-[#94A3B8] inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {leadPost.readTime}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] leading-tight">
                {leadPost.title}
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed">{leadPost.excerpt}</p>
              <div>
                <button
                  type="button"
                  onClick={() => setActivePost(leadPost)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold transition cursor-pointer"
                >
                  Read Full Article <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>
        )}

        {/* Secondary Editorial Grid */}
        {gridPosts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gridPosts.map((post) => (
              <article
                key={post.id}
                className="group bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-xs hover:shadow-lg hover:border-[#0284C7]/60 transition flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#F1F5F9] overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase mb-2">
                    <span className="text-[#DC2626]">{post.category}</span>
                    <span className="text-[#CBD5E1]">•</span>
                    <span className="text-[#64748B] font-medium">{post.readTime}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#0F172A] leading-snug mb-2 group-hover:text-[#0284C7] transition">
                    {post.title}
                  </h3>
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
        )}

        {/* Shop Callout Banner */}
        <div className="bg-[#0284C7] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-extrabold">Love these modest style ideas?</h3>
            <p className="text-sm text-sky-100">
              Shop abayas, scarves, men’s wear, bags, shoes & perfumes across 8 departments.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="px-6 py-3 rounded-lg bg-white text-[#0284C7] hover:bg-sky-50 text-sm font-bold cursor-pointer shrink-0"
          >
            Explore Shop
          </button>
        </div>
      </div>

      {/* Article Reader Modal */}
      {activePost && (
        <div
          className="fixed inset-0 z-[70] bg-[#0F172A]/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActivePost(null)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl p-6 sm:p-8 space-y-5 animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePost(null)}
              aria-label="Close article"
              className="absolute top-4 right-4 p-2 rounded-full bg-[#F1F5F9] hover:bg-[#0F172A] hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={activePost.image}
              alt={activePost.title}
              className="w-full h-64 sm:h-72 object-cover object-top rounded-xl"
            />
            <div className="text-xs font-bold text-[#DC2626] uppercase flex items-center gap-2">
              <span>{activePost.category}</span>
              <span className="text-[#CBD5E1]">•</span>
              <span className="text-[#64748B]">{activePost.date}</span>
              <span className="text-[#CBD5E1]">•</span>
              <span className="text-[#64748B]">{activePost.readTime}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] leading-tight">
              {activePost.title}
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-[#334155] leading-relaxed">
              {activePost.content.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap gap-3 justify-between items-center">
              <span className="text-xs text-[#64748B]">Written by Hijab Link UG Boutique Team</span>
              <button
                type="button"
                onClick={() => {
                  setActivePost(null);
                  navigate('shop');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#0284C7] text-white text-xs font-bold cursor-pointer"
              >
                Shop Featured Styles
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
