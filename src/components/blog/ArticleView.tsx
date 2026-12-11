import Link from "next/link";
import Image from "next/image";
import type { ComponentType } from "react";
import { Breadcrumbs, BuyButton, Container, FaqList } from "@/components/ui";
import { JsonLd } from "@/components/JsonLd";
import { LeadForm } from "@/components/LeadForm";
import { BookVisual } from "@/components/BookVisual";
import { Chat, Compare, FieldDrill, Mistake, Points, SayThis, Science, Table, Truth } from "@/components/book/BookBlocks";
import { categoryBySlug } from "@/content/categories";
import { ALL_CHAPTERS, chapterById } from "@/content/book";
import { toolById, toolChapters } from "@/content/tools";
import { chapterTeaser } from "@/content/book-teasers";
import { chapterHolds } from "@/content/book-blocks";
import { ToolRunner, type ChapterInfo } from "@/components/tools/ToolRunner";
import { CATALOG_ID, ToolCatalog } from "@/components/tools/ToolCatalog";
import { DECODER_ID, DecoderCatalog, LADDER_ID, LadderCatalog, LOOKUP_ID, LookupCatalog } from "@/components/tools/Catalogs";
import { TrendLog } from "@/components/tools/TrendLog";
import { RedditThreads } from "@/components/blog/RedditThreads";
import { autolinkTerms, postUrl, relatedPosts, type Post } from "@/lib/blog";
import { renderMdx } from "@/lib/mdx";
import { absoluteUrl, articleLd, faqLd, webAppLd } from "@/lib/seo";
import { BOOK } from "@/lib/site";

function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

function joinList(items: string[]) {
  return items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/**
 * What the page rests on. A page states it in its frontmatter (`method`); older pages get a line
 * built from what they really use: the book chapters they point to and the sources they link.
 */
function methodLine(post: Post): string {
  if (post.method) return post.method;
  const ids = post.chapters.slice(0, 3);
  const book = `${BOOK.displayTitle} (Still Gravity, 2026)`;
  const basis = ids.length ? `${ids.length === 1 ? "chapter" : "chapters"} ${joinList(ids)} of ${book}` : book;
  const sources = post.sourceCount ? ` and the ${post.sourceCount} external ${post.sourceCount === 1 ? "source" : "sources"} linked in the text` : "";
  return `Still Gravity editorial guide, drawing on ${basis}${sources}.`;
}

/** Freshness and evidence in plain sight: readers and answer engines both judge a page by them. */
function MetaLine({ post, minutes = true, className = "" }: { post: Post; minutes?: boolean; className?: string }) {
  return (
    <div className={`text-[0.86rem] text-ink-4 ${className}`}>
      <p className="flex flex-wrap gap-x-4 gap-y-1">
        <span>
          By <Link href="/about" className="text-ink-3 hover:text-ink">Still Gravity</Link>
        </span>
        <span>
          Published <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
        </span>
        <span>
          Last updated: <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time>
        </span>
        {minutes ? <span>{post.readingMinutes} min read</span> : null}
      </p>
      <p className="mt-1.5 max-w-3xl leading-relaxed text-ink-3">{post.natural ? methodLine(post) : `Method/Source: ${methodLine(post)}`}</p>
    </div>
  );
}

function KeyTakeaways({ points }: { points: string[] }) {
  return (
    <>
      <h2 className="eyebrow">Key takeaways</h2>
      <ul className="mt-3 space-y-2">
        {points.map((pt) => (
          <li key={pt} className="flex gap-3 text-[0.98rem] leading-relaxed text-ink-2">
            <span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
            <span>{pt}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * The answer capsule: the whole answer in one paragraph that makes sense on its own, as plain
 * server-rendered text right under the H1. Decision pages carry their takeaways and the next step in
 * the same card; tool pages put the tool straight after it.
 */
function AnswerCard({ answer, takeaways, cta, jumpTo, jumpLabel, natural = false, className = "" }: { answer: string; takeaways: string[]; cta: boolean; jumpTo?: string; jumpLabel?: string; natural?: boolean; className?: string }) {
  return (
    <section aria-label="The short answer" className={`slab p-5 sm:p-7 ${className}`}>
      <p className="eyebrow eyebrow-accent">{natural ? "Short answer" : "The short answer"}</p>
      <p className="mt-3 text-[1.04rem] font-medium leading-[1.55] text-ink sm:text-[1.14rem] sm:leading-relaxed">{answer}</p>
      {jumpTo ? (
        // Phones only: the tool sits right under this card but below the first screen.
        <a href={`#${jumpTo}`} className="btn btn-primary btn-block mt-4 sm:hidden">
          {jumpLabel ?? "Start the free tool"} <span aria-hidden>↓</span>
        </a>
      ) : null}
      {takeaways.length ? (
        <div className="mt-5">
          <KeyTakeaways points={takeaways} />
        </div>
      ) : null}
      {cta && natural ? (
        <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-sans text-[0.95rem]">
          <BuyButton size="md" />
          <Link href="/book/sample" className="text-ink-3 underline-offset-4 hover:text-ink hover:underline">
            or read Part 1 free
          </Link>
        </p>
      ) : cta ? (
        <div className="mt-5 flex flex-wrap gap-2">
          <BuyButton size="md" />
          <Link href="/book/sample" className="btn btn-ghost">
            Read Part 1 free
          </Link>
        </div>
      ) : null}
    </section>
  );
}

/**
 * First-hand data inside an article: named, dated and with its method stated, so a number quoted
 * from it keeps its source.
 */
function Finding({ name, method, sample, date, children }: { name: string; method: string; sample?: string; date: string; children: React.ReactNode }) {
  return (
    <section aria-label={name} className="slab-inset my-8 px-5 py-5 sm:px-6">
      <p className="eyebrow eyebrow-accent">Still Gravity data</p>
      <h3 style={{ marginTop: "0.5rem" }}>{name}</h3>
      <div className="mt-3 space-y-3">{children}</div>
      <p className="mt-4 font-sans text-[0.82rem] leading-relaxed text-ink-4">
        Method: {method} {sample ? `Sample: ${sample}. ` : ""}Collected: {date}.
      </p>
    </section>
  );
}

/** The same data block for natural-layout pages: the name as a plain heading, the method as a short footnote. */
function FindingNatural({ name, method, sample, date, children }: { name: string; method: string; sample?: string; date: string; children: React.ReactNode }) {
  const how = method.trim().replace(/\.$/, "");
  return (
    <section aria-label={name} className="slab-inset my-8 px-5 py-5 sm:px-6">
      <h3 style={{ marginTop: 0 }}>{name}</h3>
      <div className="mt-3 space-y-3">{children}</div>
      <p className="mt-4 font-sans text-[0.82rem] leading-relaxed text-ink-4">
        How we checked: {how}{sample ? ` (${sample})` : ""}, {date}.
      </p>
    </section>
  );
}

/** A ready-made reference for anyone quoting the page. The format only: no demands attached. */
function CiteThisPage({ post, url }: { post: Post; url: string }) {
  const abs = absoluteUrl(url);
  if (post.natural)
    return (
      <p className="mt-10 break-words font-sans text-[0.84rem] leading-relaxed text-ink-4">
        <span className="font-semibold text-ink-3">Cite this page:</span> Still Gravity ({post.updatedAt.slice(0, 4)}). <cite>{post.title}</cite>. {abs}
      </p>
    );
  return (
    <section aria-labelledby="cite-this-page" className="slab-inset mt-10 p-5 sm:p-6">
      <h2 id="cite-this-page" className="eyebrow">
        Cite this page
      </h2>
      <p className="mt-3 break-words text-[0.95rem] leading-relaxed text-ink-2">
        Still Gravity. ({post.updatedAt.slice(0, 4)}). <cite>{post.title}</cite>. {abs}
      </p>
      <p className="mt-2 break-words text-[0.9rem] leading-relaxed text-ink-3">
        Plain text: {post.title}, Still Gravity, last updated {formatDate(post.updatedAt)}, {abs}
      </p>
    </section>
  );
}

function BookCTA({ chapter }: { chapter?: string }) {
  const ch = chapter ? chapterById(chapter) : null;
  const teaser = ch ? chapterTeaser(ch.id) : undefined;
  return (
    <aside className="slab-ink not-prose my-8 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-7">
      <div className="w-24 shrink-0">
        <BookVisual sizes="96px" />
      </div>
      <div className="font-sans">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#f0b752]">
          {ch ? `Chapter ${ch.id} of ${BOOK.displayTitle}` : BOOK.displayTitle}
        </p>
        <p className="mt-2 text-[1.05rem] font-semibold text-[#edf0f6]">
          {ch ? ch.title : "The full playbook: 83 one-page chapters"}
        </p>
        {teaser ? (
          <blockquote className="mt-2 border-l-2 border-[#f0b752]/60 pl-3 font-serif text-[0.98rem] italic leading-relaxed text-[#d7dce5]">{teaser}</blockquote>
        ) : null}
        <p className="mt-2 text-[0.92rem] text-[#aeb8c8]">
          {ch ? (teaser ? "That’s how the chapter opens. The rest of the page has " : "On this page of the book: ") + chapterHolds(ch.id) + "." : "One page per situation: what to do, the exact words where a line matters, and the research behind the advice."}
        </p>
        <Link href="/book" className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-[0.95rem] font-semibold text-[#f0b752] hover:text-[#f5c76a]">
          See the book · {BOOK.priceLabel} <span aria-hidden>→</span>
        </Link>
      </div>
    </aside>
  );
}

function Callout({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <aside className="slab-inset my-6 px-5 py-4 font-sans text-[0.98rem] leading-relaxed text-ink-2">
      {title ? <p className="mb-1 font-semibold text-ink">{title}</p> : null}
      {children}
    </aside>
  );
}

/**
 * A Pexels photo inside an article. Pexels' CDN does the resizing (srcset), so no image
 * optimization runs on our side; width/height keep the layout from shifting.
 */
function Photo({ id, alt, credit, href, w = 1260, h = 840 }: { id: string; alt: string; credit: string; href: string; w?: number; h?: number }) {
  const base = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb`;
  return (
    <figure className="not-prose my-8">
      {/* eslint-disable-next-line @next/next/no-img-element -- Pexels CDN serves the sizes; keeps Vercel image optimization out of the bill */}
      <img
        src={`${base}&w=960`}
        srcSet={`${base}&w=640 640w, ${base}&w=960 960w, ${base}&w=1280 1280w`}
        sizes="(max-width: 1024px) 92vw, 720px"
        alt={alt}
        width={w}
        height={h}
        loading="lazy"
        decoding="async"
        className="h-auto w-full rounded-[22px] bg-slab-2"
      />
      <figcaption className="mt-2 px-1 font-sans text-[0.78rem] text-ink-4">
        Photo:{" "}
        <a href={href} rel="nofollow noopener" target="_blank" className="underline hover:text-ink-2">
          {credit}
        </a>{" "}
        on Pexels
      </figcaption>
    </figure>
  );
}

const COMPONENTS = { SayThis, Truth, FieldDrill, Mistake, Science, Chat, Compare, Table, Points, BookCTA, Callout, Photo, TrendLog, RedditThreads, Finding } as unknown as Record<
  string,
  ComponentType<Record<string, unknown>>
>;
const NATURAL_COMPONENTS = { ...COMPONENTS, Finding: FindingNatural } as unknown as Record<string, ComponentType<Record<string, unknown>>>;

export async function ArticleView({ post, preview = false }: { post: Post; preview?: boolean }) {
  const cat = categoryBySlug(post.category)!;
  const url = postUrl(post);
  const body = await renderMdx(post.body, { format: post.format, components: post.natural ? NATURAL_COMPONENTS : COMPONENTS, autolink: autolinkTerms(), self: url });
  // Natural pages carry at most one book block; when the body already has it, the template does not repeat it.
  const endCta = !(post.natural && /<BookCTA\b/.test(post.body));
  const related = relatedPosts(post, 3);
  const chapter = post.chapters[0];
  const tool = toolById(post.tool);
  // AEO format: the H1 is the reader's question and the answer capsule is the first block under it.
  const aeo = post.question && post.answer ? { question: post.question, answer: post.answer } : null;
  const catalog = tool?.kind === "generator" && tool.catalog ? tool : null;
  const decoder = tool?.kind === "decoder" ? tool : null;
  const ladder = tool?.kind === "ladder" ? tool : null;
  const lookup = tool?.kind === "lookup" ? tool : null;
  const toc = catalog
    ? [{ id: CATALOG_ID, text: catalog.catalog!.title }, ...post.headings]
    : decoder
      ? [{ id: DECODER_ID, text: decoder.catalog.title }, ...post.headings]
      : ladder
        ? [{ id: LADDER_ID, text: ladder.catalog.title }, ...post.headings]
        : lookup
          ? [{ id: LOOKUP_ID, text: lookup.catalog.title }, ...post.headings]
          : post.headings;
  const chapterMap: Record<string, ChapterInfo> = {};
  if (tool) {
    for (const id of toolChapters(tool)) {
      const c = ALL_CHAPTERS.find((x) => x.id === id);
      if (c) chapterMap[id] = { id: c.id, title: c.title, page: c.page, teaser: chapterTeaser(c.id), holds: chapterHolds(c.id) };
    }
  }

  return (
    <>
      {!preview ? (
        <JsonLd
          data={[
            articleLd(post, url),
            ...(tool ? [webAppLd(tool.name, post.description, url)] : []),
            ...(aeo || post.faq.length ? [faqLd([...(aeo ? [{ q: aeo.question, a: aeo.answer }] : []), ...post.faq])] : []),
          ]}
        />
      ) : null}
      <Container className="pt-10 sm:pt-14">
        {preview ? (
          <p className="tag tag-accent mb-4">Preview · {post.draft ? "draft" : `scheduled ${post.publishedAt}`} · not public</p>
        ) : null}
        <Breadcrumbs
          compact={Boolean(tool)}
          items={[
            { name: "Guides", path: "/blog" },
            { name: cat.name, path: `/blog/${cat.slug}` },
            { name: post.title, path: url },
          ]}
        />
        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
          <article className="min-w-0">
            <header className="max-w-3xl">
              <Link href={`/blog/${cat.slug}`} className="eyebrow eyebrow-accent hover:underline">
                {cat.name}
              </Link>
              <h1 className={`display text-ink ${tool || aeo ? "mt-3 text-[1.75rem] leading-[1.12] sm:text-[2.6rem]" : "mt-4 text-[2.3rem] sm:text-[3.2rem]"}`}>
                {aeo ? aeo.question : post.title}
              </h1>
              {post.description && !tool && !aeo ? <p className="dek mt-4 text-[1.2rem] leading-snug">{post.description}</p> : null}
              {!tool && !aeo ? <MetaLine post={post} className="mt-5" /> : null}
            </header>

            {aeo ? (
              <>
                <AnswerCard answer={aeo.answer} takeaways={tool || post.natural ? [] : post.takeaways} cta={!tool} jumpTo={tool ? "tool" : undefined} jumpLabel={post.natural && tool ? tool.name : undefined} natural={post.natural} className="mt-5" />
                <MetaLine post={post} minutes={!tool} className="mt-4" />
                {tool ? (
                  <>
                    <div id="tool" className="mt-6 scroll-mt-28">
                      <ToolRunner tool={tool} chapters={chapterMap} price={BOOK.priceLabel} />
                    </div>
                    {post.takeaways.length && !post.natural ? (
                      <section aria-label="Key takeaways" className="slab-inset mt-6 p-5 sm:p-6">
                        <KeyTakeaways points={post.takeaways} />
                      </section>
                    ) : null}
                  </>
                ) : null}
              </>
            ) : (
              <>
                {tool ? (
                  <>
                    <div className="mt-5">
                      <ToolRunner tool={tool} chapters={chapterMap} price={BOOK.priceLabel} />
                    </div>
                    {post.description ? <p className="dek mt-8 max-w-3xl text-[1.12rem] leading-snug">{post.description}</p> : null}
                    <MetaLine post={post} minutes={false} className="mt-3" />
                  </>
                ) : null}
                {post.verdict ? <AnswerCard answer={post.verdict.answer} takeaways={post.verdict.points} cta className="mt-8" /> : null}
              </>
            )}

            {post.image && !tool && !post.verdict && !aeo ? (
              <figure className="slab mt-8 overflow-hidden p-2">
                <Image
                  src={post.image.src}
                  alt={post.image.alt}
                  width={post.image.width ?? 1600}
                  height={post.image.height ?? 1000}
                  priority
                  sizes="(max-width: 1024px) 100vw, 780px"
                  className="h-auto w-full rounded-[22px]"
                />
                {post.image.credit ? (
                  <figcaption className="px-3 pb-1 pt-2 text-[0.78rem] text-ink-4">
                    Photo:{" "}
                    {post.image.creditUrl ? (
                      <a href={post.image.creditUrl} rel="nofollow noopener" target="_blank" className="underline">
                        {post.image.credit}
                      </a>
                    ) : (
                      post.image.credit
                    )}
                  </figcaption>
                ) : null}
              </figure>
            ) : null}

            {toc.length >= 3 ? (
              <nav aria-label="On this page" className="slab-inset mt-8 p-5 lg:hidden">
                <p className="eyebrow">On this page</p>
                <ol className="mt-2 space-y-1 text-[0.95rem]">
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="text-ink-3 hover:text-ink">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}

            {catalog ? <ToolCatalog tool={catalog} /> : null}
            {decoder ? <DecoderCatalog tool={decoder} /> : null}
            {ladder ? <LadderCatalog tool={ladder} /> : null}
            {lookup ? <LookupCatalog tool={lookup} /> : null}

            <div className="slab mt-8 px-5 py-8 sm:px-10 sm:py-12">
              <div className="prose-sg">{body}</div>
            </div>

            {aeo && post.natural && post.takeaways.length ? (
              // Natural pages keep their standalone points for answer engines, after the body instead of above it.
              <section aria-label="Key takeaways" className="slab-inset mt-8 p-5 sm:p-6">
                <KeyTakeaways points={post.takeaways} />
              </section>
            ) : null}

            {post.faq.length ? (
              <section className="mt-10" aria-labelledby="faq">
                <h2 id="faq" className="headline mb-5 text-[1.7rem] text-ink">
                  Questions men ask
                </h2>
                <FaqList faqs={post.faq} />
              </section>
            ) : null}

            {endCta ? <BookCTA chapter={chapter} /> : null}

            {!preview ? (
              <section aria-labelledby="part-1-free" className="slab mt-8 p-6 sm:p-8">
                <p className="eyebrow eyebrow-accent">Free · 8 chapters</p>
                <h2 id="part-1-free" className="headline mt-2 text-[1.45rem] leading-snug text-ink sm:text-[1.6rem]">
                  Not ready to buy? Get Part 1 free.
                </h2>
                <p className="mt-2 max-w-2xl text-[0.98rem] leading-relaxed text-ink-3">
                  The first eight chapters of {BOOK.displayTitle} as a PDF, with the full contents and the Situation Finder, so you can see which page handles what you’re facing.
                </p>
                <div className="mt-5 max-w-xl">
                  <LeadForm source={url} chapter={chapter} />
                </div>
              </section>
            ) : null}

            {related.length ? (
              <section className="mt-10" aria-labelledby="related">
                <h2 id="related" className="eyebrow">
                  Keep reading
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  {related.map((r) => (
                    <Link key={postUrl(r)} href={postUrl(r)} className="slab slab-hover p-5">
                      <span className="text-[0.78rem] font-semibold text-accent-text">{categoryBySlug(r.category)?.name}</span>
                      <span className="mt-2 block text-[1.02rem] font-semibold leading-snug text-ink">{r.title}</span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            <CiteThisPage post={post} url={url} />
          </article>

          <aside className="hidden lg:block">
            <div className="sticky top-28 space-y-4">
              {toc.length >= 3 ? (
                <nav aria-label="On this page" className="slab p-5">
                  <p className="eyebrow">On this page</p>
                  <ol className="mt-3 space-y-1.5 text-[0.9rem]">
                    {toc.map((h) => (
                      <li key={h.id}>
                        <a href={`#${h.id}`} className="block rounded-lg px-2 py-1 text-ink-3 hover:bg-slab-2 hover:text-ink">
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              ) : null}
              <div className="slab p-5">
                <p className="text-[0.95rem] font-semibold text-ink">{BOOK.displayTitle}</p>
                <p className="mt-1 text-[0.86rem] text-ink-3">83 chapters for the moments that keep men up at night.</p>
                <BuyButton size="md" className="btn-block mt-4" />
                <Link href="/book/sample" className="btn btn-quiet btn-sm btn-block mt-2">
                  Read Part 1 free
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </Container>
    </>
  );
}
