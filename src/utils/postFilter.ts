import type { CollectionEntry } from "astro:content";
import { SITE } from "@/config";
import isTemplateBlogPost from "./isTemplateBlogPost";

const postFilter = (post: CollectionEntry<"blog">) => {
  const { data } = post;
  const isPublishTimePassed =
    Date.now() >
    new Date(data.pubDatetime).getTime() - SITE.scheduledPostMargin;

  return (
    !data.draft &&
    !isTemplateBlogPost(post) &&
    (import.meta.env.DEV || isPublishTimePassed)
  );
};

export default postFilter;
