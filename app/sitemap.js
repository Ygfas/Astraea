const siteUrl = "https://astraea-tarot.vercel.app";

export default function sitemap() {
  const lastModified = new Date();
  return [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteUrl}/arsip`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/tentang`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.6,
    },
  ];
}
