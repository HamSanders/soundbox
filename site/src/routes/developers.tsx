/**
 * `/developers/`: one page with everything an AI agent (or the developer
 * driving one) needs to understand, install and drive Mirli.
 *
 * Why one page and not a section of many: an agent that is handed a URL
 * fetches that URL, and anything behind a second click is a second fetch it
 * may not make. So the install paths, the MCP configs for each client, every
 * tool, the HTTP API, the environment variables and the limits all live here,
 * and the full docs are linked for depth. The same content is published as
 * Markdown at `/developers/index.md` and leads `llms-full.txt`; see
 * docs/agents-discovery.md for the standards behind those files.
 *
 * The words live in `src/developers/content.ts`, which the Markdown is also
 * rendered from. The page shows its own copy of that prose, from the i18n
 * messages (`app/src/i18n/en/developers.ts`), so it can be translated while
 * the Markdown stays English; the commands and configs still come from
 * content.ts. The tool list and the environment variables are not written
 * anywhere: they come from `virtual:developer-facts`, which reads
 * `server/src/mcp/server.ts` and `docs/INSTALL-ENV.md` at build time.
 */

import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import facts from "virtual:developer-facts";
import { Button } from "@/components/ui/button";
import { SeoHead } from "@/components/seo-head";
import { C, CopyBlock, Note } from "@/components/docs-primitives";
import {
  AGENT_FILES,
  CLIENTS,
  CURL,
  DOCS,
  FACTS,
  IMAGE,
  INSTALL,
  MCP_URL,
  PAGE,
  REPO,
  argSignature,
  stripLinks,
} from "../developers/content";
import { useMessages } from "@/i18n/context";
import { fmt, rich } from "@/i18n/format";

/** The sections, in order; their headings are in `developers.sections`. */
const SECTIONS = ["install", "connect", "tools", "api", "env", "limits", "docs"] as const;

/** The prose of one entry of `INSTALL` or `CLIENTS` in content.ts, from the messages. */
type InstallCopy = { title: string; when: string; steps: string[] };
type ClientCopy = { where: string; file?: string; install?: string; note?: string };

const LINK = "text-primary underline underline-offset-4";

/** Prose with `backtick` spans as inline code and bare https URLs as links. */
function Prose({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|https:\/\/[^\s)]+[^\s).,;:])/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 1)
          return <C key={i}>{part.slice(1, -1)}</C>;
        if (part.startsWith("https://"))
          return (
            <a key={i} href={part} className={LINK}>
              {part.replace(/^https:\/\//, "")}
            </a>
          );
        return part;
      })}
    </>
  );
}

function DocLink({ path, children }: { path: string; children: ReactNode }) {
  return path.startsWith("http") || path.includes(".") ? (
    <a href={path} className={LINK}>
      {children}
    </a>
  ) : (
    <Link to={path} className={LINK}>
      {children}
    </Link>
  );
}

function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="mt-16 scroll-mt-20 border-t pt-12">
      <h2 className="font-heading text-2xl font-semibold tracking-tight">{title}</h2>
      {intro && (
        <p className="text-muted-foreground mt-3 max-w-2xl leading-relaxed">{intro}</p>
      )}
      <div className="mt-8">{children}</div>
    </section>
  );
}

function H3({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h3 id={id} className="font-heading scroll-mt-20 text-base font-semibold tracking-tight">
      {children}
    </h3>
  );
}

function jsonLd(summary: string): object[] {
  const origin = (import.meta.env.VITE_SITE_ORIGIN ?? "").replace(/\/+$/, "");
  const url = origin ? `${origin}/developers/` : undefined;
  return [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Mirli",
      alternateName: "Soundbox",
      description: summary,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Windows 10, Windows 11, macOS, Linux",
      softwareVersion: facts.version,
      license: "https://opensource.org/licenses/MIT",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      downloadUrl: `${REPO}/releases/latest`,
      ...(origin ? { url: `${origin}/`, softwareHelp: { "@type": "WebPage", url } } : {}),
      sameAs: [REPO],
      subjectOf: {
        "@type": "SoftwareSourceCode",
        name: "Mirli source code",
        codeRepository: REPO,
        programmingLanguage: ["TypeScript", "Rust"],
        license: "https://opensource.org/licenses/MIT",
      },
    },
  ];
}

export function DevelopersPage() {
  const t = useMessages().developers;
  const installCopy = t.install.paths as Record<string, InstallCopy | undefined>;
  const clientCopy = t.connect.clients as Record<string, ClientCopy | undefined>;
  const sectionTitle = (id: (typeof SECTIONS)[number]) =>
    id === "tools" ? fmt(t.sections.tools, { count: facts.tools.length }) : t.sections[id];
  const code = (text: string) => <C>{text}</C>;

  return (
    <div className="text-foreground">
      <SeoHead
        title={t.seo.title}
        description={t.seo.description}
        path={PAGE.path}
        jsonLd={jsonLd(t.hero.summary)}
      />

      <div className="mx-auto w-full max-w-3xl px-4">
        {/* ------------------------------------------------------------ hero */}
        <header className="py-12">
          <p className="label-caps text-primary">{t.hero.eyebrow}</p>
          <h1 className="font-heading mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {t.hero.title}
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl leading-relaxed text-pretty sm:text-lg">
            {t.hero.summary}
          </p>
          <p className="text-muted-foreground mt-4 max-w-2xl text-sm leading-relaxed">
            {rich(t.hero.identifiers, { code }, { image: IMAGE, version: facts.version })}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            <Button asChild>
              <a href="#connect">{t.hero.connect}</a>
            </Button>
            <Button variant="outline" asChild>
              <a href="/developers/index.md">{t.hero.markdown}</a>
            </Button>
            <Button variant="outline" asChild>
              <a href="/llms-full.txt">llms-full.txt</a>
            </Button>
          </div>

          <dl className="mt-8 divide-y rounded-2xl border">
            {FACTS.map((f, i) => {
              const copy = t.facts[i];
              const value =
                copy?.value !== undefined ? fmt(copy.value, { url: MCP_URL, image: IMAGE }) : f.value;
              return (
                <div key={f.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
                  <dt className="label-caps text-muted-foreground pt-0.5">{copy?.label ?? f.label}</dt>
                  <dd className="min-w-0 text-sm leading-relaxed break-words">
                    {f.code ? <C>{f.value}</C> : <Prose text={value} />}
                  </dd>
                </div>
              );
            })}
          </dl>

          <nav aria-label={t.nav.label} className="mt-8">
            <p className="label-caps text-muted-foreground">{t.nav.label}</p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {SECTIONS.map((id) => (
                <li key={id}>
                  <a href={`#${id}`} className="text-muted-foreground hover:text-foreground">
                    {sectionTitle(id)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </header>

        {/* --------------------------------------------------------- install */}
        <Section
          id="install"
          title={sectionTitle("install")}
          intro={t.install.intro}
        >
          <div className="space-y-12">
            {INSTALL.map((p) => {
              const copy = installCopy[p.id];
              const title = copy?.title ?? p.title;
              return (
                <div key={p.id} id={`install-${p.id}`} className="scroll-mt-20">
                  <H3>{title}</H3>
                  <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                    <Prose text={copy?.when ?? p.when} />
                  </p>
                  <div className="mt-4 space-y-3">
                    {p.steps.map((s, i) => (
                      <div key={i} className="space-y-2">
                        <p className="text-sm leading-relaxed">
                          <Prose text={copy?.steps[i] ?? s.text} />
                        </p>
                        {s.code && (
                          <CopyBlock
                            code={s.code}
                            language={s.lang}
                            label={fmt(t.copy.step, { title })}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            <div>
              <H3 id="agent-rules">{t.install.rulesTitle}</H3>
              <ul className="text-muted-foreground mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
                {t.install.rules.map((r) => (
                  <li key={r}>
                    <Prose text={r} />
                  </li>
                ))}
              </ul>
              <p className="text-muted-foreground mt-3 text-sm">
                {rich(t.install.walkthrough, {
                  link: (text) => (
                    <a href={`${REPO}/blob/main/docs/INSTALL-AGENT.md`} className={LINK}>
                      {text}
                    </a>
                  ),
                })}
              </p>
            </div>
          </div>
        </Section>

        {/* --------------------------------------------------------- connect */}
        <Section
          id="connect"
          title={sectionTitle("connect")}
          intro={rich(t.connect.intro, { code }, { url: MCP_URL })}
        >
          <div className="space-y-10">
            {CLIENTS.map((c) => {
              const copy = clientCopy[c.id];
              const note = c.note && (copy?.note ?? c.note);
              return (
                <div key={c.id} id={`client-${c.id}`} className="min-w-0 scroll-mt-20">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <H3>{c.client}</H3>
                    {c.install && (
                      <a href={c.install.href} className="label-caps text-primary hover:underline">
                        {copy?.install ?? c.install.label} ↗
                      </a>
                    )}
                  </div>
                  <p className="text-muted-foreground mt-1 text-sm">
                    <Prose text={copy?.where ?? c.where} />
                  </p>
                  <CopyBlock
                    className="mt-3"
                    code={c.code}
                    language={c.lang}
                    label={fmt(t.copy.config, { client: c.client })}
                  />
                  {c.file && (
                    <>
                      <p className="text-muted-foreground mt-3 text-sm">
                        <Prose text={fmt(t.connect.orIn, { where: copy?.file ?? c.file.where })} />
                      </p>
                      <CopyBlock
                        className="mt-2"
                        code={c.file.code}
                        language={c.file.lang}
                        label={fmt(t.copy.configFile, { client: c.client })}
                      />
                    </>
                  )}
                  {note && (
                    <div className="mt-3">
                      <Note>
                        <Prose text={note} />
                      </Note>
                    </div>
                  )}
                  <p className="text-muted-foreground mt-2 text-xs">
                    {rich(
                      t.connect.source,
                      {
                        docs: (text) => (
                          <a
                            href={c.source}
                            className="hover:text-foreground underline underline-offset-4"
                          >
                            {text}
                          </a>
                        ),
                      },
                      { client: c.client },
                    )}
                  </p>
                </div>
              );
            })}
            <ul className="text-muted-foreground list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
              {t.connect.notes.map((n) => (
                <li key={n}>
                  <Prose text={n} />
                </li>
              ))}
            </ul>
          </div>
        </Section>

        {/* ----------------------------------------------------------- tools */}
        <Section
          id="tools"
          title={sectionTitle("tools")}
          intro={rich(t.tools.intro, {
            code,
            reference: (text) => (
              <Link to="/docs/mcp" className={LINK}>
                {text}
              </Link>
            ),
          })}
        >
          <ul className="space-y-4">
            {facts.tools.map((tool) => (
              <li
                key={tool.name}
                id={`tool-${tool.name.replace(/\./g, "-")}`}
                className="border-border/60 min-w-0 scroll-mt-20 rounded-xl border p-4"
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <code className="font-mono text-sm font-medium break-all">{tool.name}</code>
                  <span className="text-muted-foreground text-xs">{tool.title}</span>
                </div>
                <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                  <Prose text={tool.description} />
                </p>
                {tool.args.length > 0 ? (
                  <ul className="mt-3 space-y-1.5">
                    {tool.args.map((a) => (
                      <li key={a.name} className="text-xs leading-relaxed">
                        <code className="font-mono break-all">{argSignature(a)}</code>
                        {a.description && (
                          <span className="text-muted-foreground">
                            {" "}
                            · <Prose text={a.description.replace(/\n+/g, " ")} />
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground mt-3 text-xs">{t.tools.noArgs}</p>
                )}
              </li>
            ))}
          </ul>
        </Section>

        {/* ------------------------------------------------------------- api */}
        <Section
          id="api"
          title={sectionTitle("api")}
          intro={t.api.intro}
        >
          <ul className="text-muted-foreground list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
            {t.api.rules.map((r) => (
              <li key={r}>
                <Prose text={r} />
              </li>
            ))}
          </ul>
          <div className="mt-10 space-y-8">
            {CURL.map((c, i) => {
              const copy = t.api.examples[i];
              const title = copy?.title ?? c.title;
              return (
                <div key={c.title} className="min-w-0">
                  <H3>{title}</H3>
                  <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                    <Prose text={copy?.text ?? c.text} />
                  </p>
                  <CopyBlock className="mt-3" code={c.code} label={fmt(t.copy.step, { title })} />
                </div>
              );
            })}
          </div>
          <p className="text-muted-foreground mt-8 text-sm">
            {rich(t.api.reference, {
              link: (text) => (
                <Link to="/docs/api" className={LINK}>
                  {text}
                </Link>
              ),
            })}
          </p>
        </Section>

        {/* ------------------------------------------------------------- env */}
        <Section
          id="env"
          title={sectionTitle("env")}
          intro={rich(t.env.intro, {
            link: (text) => (
              <Link to="/docs/install-env" className={LINK}>
                {text}
              </Link>
            ),
          })}
        >
          <dl className="divide-y rounded-2xl border">
            {facts.envVars.map((e) => (
              <div key={e.names.join()} className="px-4 py-3">
                <dt className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  {e.names.map((n) => (
                    <code key={n} className="font-mono text-sm font-medium break-all">
                      {n}
                    </code>
                  ))}
                  <span className="text-muted-foreground text-xs">
                    <Prose text={e.readBy} />
                  </span>
                </dt>
                <dd className="text-muted-foreground mt-1 text-sm leading-relaxed">
                  <Prose text={stripLinks(e.description).replace(/\*\*/g, "")} />
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        {/* ---------------------------------------------------------- limits */}
        <Section id="limits" title={sectionTitle("limits")}>
          <dl className="divide-y rounded-2xl border">
            {t.limits.map((l) => (
              <div key={l.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
                <dt className="label-caps text-muted-foreground pt-0.5">{l.label}</dt>
                <dd className="text-sm leading-relaxed">
                  <Prose text={l.value} />
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        {/* ------------------------------------------------------------ docs */}
        <Section id="docs" title={sectionTitle("docs")}>
          <ul className="grid gap-4 sm:grid-cols-2">
            {DOCS.map((d, i) => {
              const copy = t.docs.items[i];
              return (
                <li key={d.path} className="border-border/60 rounded-xl border p-4">
                  <DocLink path={d.path}>
                    <span className="font-heading text-sm font-semibold">{copy?.label ?? d.label}</span>
                  </DocLink>
                  <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                    {copy?.blurb ?? d.blurb}
                  </p>
                </li>
              );
            })}
          </ul>

          <H3 id="files">
            <span className="mt-12 block">{t.docs.filesTitle}</span>
          </H3>
          <ul className="mt-4 space-y-2 pb-20 text-sm">
            {AGENT_FILES.map((f, i) => (
              <li key={f.path}>
                <DocLink path={f.path}>
                  <code className="font-mono">
                    {f.path === "/developers/index.md" ? t.hero.markdown : f.label}
                  </code>
                </DocLink>
                <span className="text-muted-foreground">: {t.docs.files[i] ?? f.blurb}</span>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  );
}
