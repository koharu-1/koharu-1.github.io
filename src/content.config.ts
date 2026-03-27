import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { SITE } from "@/config";

export const BLOG_PATH = "src/data/blog";
export const JOURNAL_PATH = "src/data/journal";
export const LIBRARY_PATH = "src/data/library";

const blog = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: `./${BLOG_PATH}` }),
  schema: ({ image }) =>
    z.object({
      author: z.string().default(SITE.author),
      pubDatetime: z.date(),
      modDatetime: z.date().optional().nullable(),
      title: z.string(),
      featured: z.boolean().optional(),
      draft: z.boolean().optional(),
      tags: z.array(z.string()).default(["others"]),
      ogImage: image().or(z.string()).optional(),
      description: z.string(),
      canonicalURL: z.string().optional(),
      hideEditPost: z.boolean().optional(),
      timezone: z.string().optional(),
    }),
});

const journal = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: `./${JOURNAL_PATH}` }),
  schema: z.object({
    // 日记不需要标题，只需要日期和可选的心情标签
    pubDatetime: z.date(),
    mood: z.string().optional(),       // 可选心情：☀️ 🌧️ 🌙 📖 🎵 等
    draft: z.boolean().optional(),
  }),
});

const library = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: `./${LIBRARY_PATH}` }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // 类型：book | movie | music | anime | tv
      category: z.enum(["book", "movie", "music", "anime", "tv"]),
      coverImage: image().or(z.string()).optional(),
      tags: z.array(z.string()).default([]),
      rating: z.number().min(1).max(5),     // 1-5 星评分
      shortReview: z.string(),               // 一句短评
      author: z.string().optional(),         // 书的作者 / 导演 / 歌手
      pubDatetime: z.date(),                 // 记录日期
      draft: z.boolean().optional(),
    }),
});

export const collections = { blog, journal, library };
