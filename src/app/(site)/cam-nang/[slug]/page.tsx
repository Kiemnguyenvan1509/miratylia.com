import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BLOG_NAME, BLOG_PATH, postCategories, postCategoryHref, postHref } from "@/config/blog";
import { site } from "@/config/site";
import { getAllPostSlugs, getPostBySlug, getRelatedPosts, type Post } from "@/lib/blog";
import { BRAND_OG_IMAGE, firstDescription, pageMetadata, type OgImage } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { PostArticle } from "@/components/blog/PostArticle";
import { PostCard } from "@/components/blog/PostCard";
import { ZaloCtaBand } from "@/components/home/ZaloCtaBand";

/** Slug giữ chỗ khi chưa có bài nào: Cache Components bắt buộc generateStaticParams trả về ít nhất 1 tham số. */
const PLACEHOLDER_SLUG = "chua-co-bai-viet";

export async function generateStaticParams() {
  const slugs = await getAllPostSlugs();
  return (slugs.length > 0 ? slugs : [PLACEHOLDER_SLUG]).map((slug) => ({ slug }));
}

function postImage(post: Post): OgImage {
  const url = post.ogImageUrl || post.coverUrl;
  return url ? { url, alt: post.coverAlt || post.title } : BRAND_OG_IMAGE;
}

export async function generateMetadata({ params }: PageProps<"/cam-nang/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  // Layout tự thêm " | Mira Tylia" sau tiêu đề.
  return pageMetadata({
    title: post.seoTitle || post.title,
    description: firstDescription(post.seoDescription, post.excerpt),
    path: postHref(post.slug),
    image: postImage(post),
    article: { publishedTime: post.publishedAt, modifiedTime: post.updatedAt, section: postCategories[post.category].name },
  });
}

/** Đọc params BÊN TRONG <Suspense> (giống trang sản phẩm) để bài admin đăng sau khi build vẫn có metadata đúng. */
export default function PostPage(props: PageProps<"/cam-nang/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[80svh] pt-header" aria-busy="true" />}>
      <PostContent {...props} />
    </Suspense>
  );
}

async function PostContent({ params }: PageProps<"/cam-nang/[slug]">) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  const related = await getRelatedPosts(post);
  const url = new URL(postHref(post.slug), site.url).toString();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.seoDescription || post.excerpt,
      ...(post.coverUrl ? { image: [new URL(post.coverUrl, site.url).toString()] } : {}),
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      articleSection: postCategories[post.category].name,
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: site.name, url: site.url },
      publisher: { "@type": "Organization", name: site.name, url: site.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Trang chủ", item: site.url },
        { "@type": "ListItem", position: 2, name: BLOG_NAME, item: new URL(BLOG_PATH, site.url).toString() },
        {
          "@type": "ListItem",
          position: 3,
          name: postCategories[post.category].name,
          item: new URL(postCategoryHref(post.category), site.url).toString(),
        },
        { "@type": "ListItem", position: 4, name: post.title, item: url },
      ],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PostArticle post={post} />

      {related.length > 0 && (
        <section aria-labelledby="bai-lien-quan" className="cv-auto bg-sand/40 py-14 lg:py-20">
          <Container className="flex flex-col gap-8">
            <Reveal className="flex flex-col gap-2">
              <span className="text-label-uppercase text-primary uppercase">{BLOG_NAME}</span>
              <h2 id="bai-lien-quan" className="text-headline-lg-mobile lg:text-headline-lg">
                Bài viết liên quan
              </h2>
            </Reveal>
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {related.map((p) => (
                <li key={p.id}>
                  <PostCard post={p} headingLevel="h3" />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <ZaloCtaBand />
    </>
  );
}
