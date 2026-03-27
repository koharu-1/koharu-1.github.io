import type { CollectionEntry } from "astro:content";

const TEMPLATE_FILE_NAMES = new Set([
  "adding-new-post.md",
  "customizing-astropaper-theme-color-schemes.md",
  "dynamic-og-images.md",
  "how-to-add-latex-equations-in-blog-posts.md",
  "how-to-configure-astropaper-theme.md",
  "how-to-integrate-giscus-comments.md",
  "how-to-update-dependencies.md",
  "predefined-color-schemes.md",
  "setting-dates-via-git-hooks.md",
]);

const TEMPLATE_PATH_FRAGMENTS = [
  "src/data/blog/examples/",
  "src/data/blog/_releases/",
];

const normalizePath = (path = "") => path.replace(/\\/g, "/");

const isTemplateBlogPost = (post: CollectionEntry<"blog">) => {
  const filePath = normalizePath(post.filePath);
  const fileName = filePath.split("/").pop() ?? "";

  return (
    TEMPLATE_FILE_NAMES.has(fileName) ||
    TEMPLATE_PATH_FRAGMENTS.some(fragment => filePath.includes(fragment))
  );
};

export default isTemplateBlogPost;
