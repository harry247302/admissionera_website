"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, Tag } from "lucide-react";
import type { Blog } from "@/lib/blogs";
import {
  formatBlogDate,
  calculateReadingTime,
  sanitizeExcerpt,
  resolveBlogImageUrl,
} from "@/lib/blogs";

interface BlogCardProps {
  blog: Blog;
  priority?: boolean;
}

export function BlogCard({ blog, priority = false }: BlogCardProps) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = resolveBlogImageUrl(blog.featured_image);
  const formattedDate = formatBlogDate(blog.published_at || blog.created_at);
  const readingTime = calculateReadingTime(blog.excerpt || blog.content);
  const excerptText = sanitizeExcerpt(blog.excerpt || blog.content);

  const fallbackImage = "/hero/slide-1.png";

  return (
    <article className="group era-card-lift flex h-full flex-col overflow-hidden rounded-2xl border border-violet-100/80 bg-white shadow-[0_8px_24px_rgba(23,19,74,0.04)] transition-all duration-300 hover:border-purple-200 hover:shadow-[0_18px_36px_rgba(91,33,182,0.1)]">
      {/* Featured Image */}
      <Link href={`/blogs/${blog.slug}`} className="relative block aspect-[900/380] w-full overflow-hidden bg-violet-50" aria-label={blog.title}>
        <Image
          src={imageError || !imageUrl ? fallbackImage : imageUrl}
          alt={blog.title}
          fill
          priority={priority}
          unoptimized
          onError={() => setImageError(true)}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {blog.category && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#5B21B6] shadow-sm">
            <Tag className="h-3 w-3" />
            {blog.category}
          </span>
        )}
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#6B6480]">
          {formattedDate && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {formattedDate}
            </span>
          )}
          {readingTime && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {readingTime}
            </span>
          )}
        </div>

        <h3 className="line-clamp-2 text-[16px] font-extrabold leading-snug text-[#2A2140] transition-colors group-hover:text-[#5B21B6]">
          <Link href={`/blogs/${blog.slug}`}>{blog.title}</Link>
        </h3>

        {excerptText && <p className="mt-2 line-clamp-3 text-[13px] leading-6 text-[#6B6480]">{excerptText}</p>}

        <Link
          href={`/blogs/${blog.slug}`}
          className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-[#5B21B6] transition-all group-hover:gap-2.5"
        >
          Read More <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}

