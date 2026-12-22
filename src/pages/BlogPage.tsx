import React, { useState, useMemo } from 'react';
import { Calendar, Eye, Clock, ArrowRight, Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { BlogPost } from '../types';

const SIDEBAR_CATEGORIES = [
  'Fashion Tips',
  'Lifestyle',
  'Shopping Guide',
  'Style Guide',
  'Trends',
];

export const BlogPage: React.FC = () => {
  const { blogPosts, navigate } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All Articles');
  const [search, setSearch] = useState('');
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogPosts.filter((post) => {
      if (selectedCategory !== 'All Articles' && post.category !== selectedCategory) return false;
      if (q) {
        const hay = `${post.title} ${post.excerpt} ${post.category}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [blogPosts, selectedCategory, search]);

  const countFor = (cat: string) =>
    cat === 'All Articles'
      ? blogPosts.length
      : blogPosts.filter((p) => p.category === cat).length;

  return (
    <main className="min-h-screen bg-[#F4F7FA] py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT: 2-Column Clean Article Grid */}
          <div className="lg:col-span-8">
            {filteredPosts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center">
                <p className="text-lg font-bold text-[#0F172A] mb-1">No articles found</p>
                <p className="text-sm text-[#64748B] mb-4">
                  Try clearing your search or choosing another category.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSelectedCategory('All Articles');
                  }}
                  className="px-5 py-2 rounded-lg bg-[#0284C7] text-white text-xs font-bold cursor-pointer"
                >
                  Show All Articles
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {filteredPosts.map((post) => (
                  <article
                    key={post.id}
                    className="group bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-xs hover:shadow-md transition flex flex-col"
                  >
                    {/* Image with Top-Left Category Pill */}
                    <div
                      onClick={() => setActivePost(post)}
                      className="relative aspect-[16/11] bg-[#F1F5F9] overflow-hidden cursor-pointer"
                    >
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#DC2626] text-white text-[11px] font-bold shadow-sm">
                        {post.category}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="p-5 flex-1 flex flex-col">
                      <h2
                        onClick={() => setActivePost(post)}
                        className="text-lg font-bold text-[#0F172A] leading-snug mb-2 group-hover:text-[#0284C7] transition cursor-pointer"
                      >
                        {post.title}
                      </h2>
                      <p className="text-sm text-[#64748B] leading-relaxed mb-4 line-clamp-2 flex-1">
                        {post.excerpt}
                      </p>

                      {/* Meta Row: Date • Views • Read Time */}
                      <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#64748B] mb-3.5">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {post.date}
                        </span>
                        <span className="text-[#CBD5E1]">•</span>
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" />
                          {post.views ?? 420} Views
                        </span>
                        <span className="text-[#CBD5E1]">•</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {post.readTime}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActivePost(post)}
                        className="inline-flex items-center gap-1 text-sm font-bold text-[#0284C7] hover:text-[#DC2626] transition cursor-pointer w-fit"
                      >
                        <span>Read More</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Clean Sidebar (Search Blog + Categories with counts) */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-[120px]">
            {/* Search Blog Card */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-3">
              <h3 className="text-base font-bold text-[#0F172A]">Search Blog</h3>
              <div className="relative">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search articles..."
                  className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:border-[#0284C7] focus:outline-none text-sm"
                />
                <Search className="w-4 h-4 text-[#94A3B8] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Categories Card */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-1 h-5 rounded-full bg-[#DC2626]" />
                <h3 className="text-base font-bold text-[#0F172A]">Categories</h3>
              </div>

              <div className="space-y-1">
                {['All Articles', ...SIDEBAR_CATEGORIES].map((cat) => {
                  const active = selectedCategory === cat;
                  const count = countFor(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition cursor-pointer ${
                        active
                          ? 'bg-sky-50 text-[#0284C7] font-bold'
                          : 'text-[#334155] hover:bg-[#F8FAFC] font-medium'
                      }`}
                    >
                      <span>{cat}</span>
                      <span
                        className={`min-w-[24px] h-6 px-2 rounded-full text-xs font-semibold flex items-center justify-center ${
                          active
                            ? 'bg-white text-[#0284C7] shadow-2xs'
                            : 'bg-[#F1F5F9] text-[#64748B]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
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
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#64748B]">
              <span className="px-2.5 py-0.5 rounded-full bg-[#DC2626] text-white font-bold">
                {activePost.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> {activePost.date}
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" /> {activePost.views ?? 420} Views
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {activePost.readTime}
              </span>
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
              <span className="text-xs text-[#64748B]">Hijab Link UG • 65 Main Street, Jinja</span>
              <button
                type="button"
                onClick={() => {
                  setActivePost(null);
                  navigate('shop');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold cursor-pointer"
              >
                Shop These Styles
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
