const githubOwner = process.env.GITHUB_REPOSITORY_OWNER ?? "koharu-1";
const defaultWebsite = `https://${githubOwner}.github.io/`;

export const SITE = {
  website: process.env.PUBLIC_SITE_URL ?? defaultWebsite,
  author: "筱妍",
  profile: "https://github.com/koharu-1",
  desc: "把读过的、写下的与尚未说完的话，慢慢归档成一张可以反复翻阅的纸上书桌。",
  title: "筱妍的乌托邦",
  ogImage: "astropaper-og.jpg",
  lightAndDarkMode: true,
  postPerIndex: 4,
  postPerPage: 4,
  scheduledPostMargin: 15 * 60 * 1000,
  showArchives: true,
  showBackButton: true,
  editPost: {
    enabled: false,
    text: "",
    url: "",
  },
  dynamicOgImage: true,
  dir: "ltr",
  lang: "zh-CN",
  timezone: "Asia/Shanghai",
} as const;
