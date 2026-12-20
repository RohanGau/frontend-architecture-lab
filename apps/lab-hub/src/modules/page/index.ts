import {
  AUTHOR_LD,
  SITE,
  buildHead,
  originFor,
  pageTitle,
  type SiteEnv,
} from '../../../../../shared/site-meta.ts';
import type { Decision, Docs, Topic } from '../docs/index.ts';

export type LabCard = { slug: string; title: string; topic?: string };
export type PageContext = { apps: LabCard[]; docs: Docs; env: SiteEnv };

export const REPO = 'https://github.com/RohanGau/frontend-architecture-lab';
const GH = 'https://github.com/RohanGau';

export const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c
  );

/** Inline markdown from TRACKER cells: code spans and links only. Escapes first, so it is safe. */
export function inline(md: string, live: ReadonlySet<string>): string {
  return escape(md)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text: string, url: string) => {
      const href = /^https:\/\//.test(url)
        ? url
        : /^[\w./#-]+$/.test(url)
          ? `${REPO}/blob/main/docs/${url.replace(/^\.\//, '')}`
          : null;
      return href ? `<a href="${href}">${text}</a>` : text;
    })
    .replace(/`([^`]+)`/g, (_, code: string) => {
      const slug = /^apps\/([a-z0-9-]+)$/.exec(code)?.[1];
      return slug && live.has(slug)
        ? `<a href="/lab/${slug}/"><code>${code}</code></a>`
        : `<code>${code}</code>`;
    });
}

// Inline and hashed into the CSP by the worker, so the page needs no second request and no JS.
export const STYLES = `
:root{color-scheme:light dark;--bg:#fbfaf8;--panel:#fff;--ink:#1d1d1f;--muted:#5f6368;--line:#e4e2dd;--accent:#3451b2;--accent-bg:#eef1fb;--ok:#1f7a4d;--ok-bg:#e7f5ee;--warn:#8a5a00;--warn-bg:#fdf3dc;--mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
@media (prefers-color-scheme:dark){:root{--bg:#121316;--panel:#1a1c20;--ink:#e8e6e3;--muted:#9aa0a6;--line:#2c2f35;--accent:#8ea2f0;--accent-bg:#1f2540;--ok:#6fcf97;--ok-bg:#15291f;--warn:#f2c46d;--warn-bg:#2d2414}}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:4.5rem}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--accent);text-underline-offset:.18em}
a:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:4px}
code{font:0.86em var(--mono);background:var(--accent-bg);padding:.08em .35em;border-radius:4px}
.skip{position:absolute;left:-999px}.skip:focus{left:1rem;top:1rem;z-index:2;background:var(--panel);padding:.5rem .75rem}
.bar{position:sticky;top:0;z-index:1;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.bar>div,main,footer{max-width:68rem;margin:0 auto;padding:0 1.25rem}
.bar>div{display:flex;align-items:center;gap:1.25rem;height:3.5rem}
.crumb{font:600 .95rem var(--mono);color:var(--ink);text-decoration:none;margin-right:auto}
.crumb span{color:var(--muted);font-weight:400}
.bar nav{display:flex;gap:1rem;font-size:.92rem}
.bar nav a{color:var(--muted);text-decoration:none}.bar nav a:hover{color:var(--ink)}
.badge{font:600 .72rem var(--mono);text-transform:uppercase;letter-spacing:.06em;color:var(--warn);background:var(--warn-bg);padding:.15rem .5rem;border-radius:99px}
.hero{padding:3rem 0 0}
.eyebrow{font:600 .78rem var(--mono);text-transform:uppercase;letter-spacing:.1em;color:var(--accent);margin:0 0 .75rem}
h1{font-size:clamp(2rem,4.5vw,3rem);line-height:1.1;letter-spacing:-.02em;margin:0 0 1rem}
.lede{font-size:1.15rem;color:var(--muted);max-width:44rem;margin:0}
.loop{display:grid;grid-template-columns:repeat(4,1fr);gap:.5rem;list-style:none;padding:0;margin:0;counter-reset:s}
.loop li{counter-increment:s;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:.85rem 1rem}
.loop li::before{content:counter(s,decimal-leading-zero);font:600 .75rem var(--mono);color:var(--accent);display:block}
.loop b{display:block}.loop span{color:var(--muted);font-size:.88rem}
.stats{display:flex;flex-wrap:wrap;gap:2rem;margin:1.75rem 0 0;padding:1rem 0;border-block:1px solid var(--line)}
.stats div{display:flex;flex-direction:column}
.stats dt{order:2;color:var(--muted);font-size:.85rem}.stats dd{order:1;margin:0;font:600 1.6rem/1.2 var(--mono)}
section{padding:2.75rem 0 .5rem}
h2{font-size:1.35rem;letter-spacing:-.01em;margin:0 0 .35rem}
.sub{color:var(--muted);margin:0 0 1.25rem}
h3{font:600 .8rem var(--mono);text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin:1.75rem 0 .5rem}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(19rem,1fr));gap:1rem;list-style:none;padding:0;margin:0}
.card{position:relative;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:1.15rem 1.25rem;display:flex;flex-direction:column;gap:.35rem;transition:border-color .15s}
.card:hover,.card:focus-within{border-color:var(--accent)}
.card h3{all:unset;font-weight:650;font-size:1.08rem}
.card h3 a{color:var(--ink);text-decoration:none}
.card h3 a::after{content:"";position:absolute;inset:0;border-radius:12px}
.card p{margin:0;color:var(--muted);font-size:.93rem}
.card .meta{display:flex;justify-content:space-between;align-items:center;margin-top:.6rem;font:.82rem var(--mono);color:var(--muted)}
.card .meta a{position:relative;z-index:1}
.empty{background:var(--panel);border:1px dashed var(--line);border-radius:12px;padding:1.25rem;color:var(--muted)}
.now{display:flex;flex-wrap:wrap;gap:.5rem;margin:0 0 .5rem;padding:0;list-style:none}
.now li{background:var(--accent-bg);color:var(--ink);border-radius:99px;padding:.3rem .8rem;font-size:.9rem}
.topics{list-style:none;padding:0;margin:0;border:1px solid var(--line);border-radius:12px;background:var(--panel);overflow:hidden}
.topics li{display:grid;grid-template-columns:2.25rem minmax(0,1.1fr) minmax(0,1fr) 6.5rem;gap:1rem;align-items:baseline;padding:.7rem 1rem;border-top:1px solid var(--line)}
.topics li:first-child{border-top:0}
.topics .n{font:.85rem var(--mono);color:var(--muted)}
.topics .t{font-weight:550}
.topics .w{color:var(--muted);font-size:.88rem;overflow-wrap:anywhere}
.topics .x{display:block;font-size:.82rem}
.pill{justify-self:end;font:600 .72rem var(--mono);text-transform:uppercase;letter-spacing:.05em;padding:.2rem .55rem;border-radius:99px;color:var(--muted);border:1px solid var(--line);white-space:nowrap}
.pill.progress{color:var(--accent);background:var(--accent-bg);border-color:transparent}
.pill.done{color:var(--ok);background:var(--ok-bg);border-color:transparent}
.topics li.active{background:linear-gradient(90deg,var(--accent-bg),transparent 60%)}
.adr{list-style:none;padding:0;margin:0;display:grid;gap:.15rem}
.adr li{display:grid;grid-template-columns:3.5rem 1fr auto;gap:1rem;padding:.55rem 0;border-bottom:1px solid var(--line);align-items:baseline}
.adr .id{font:.85rem var(--mono);color:var(--muted)}
.adr .st{font-size:.82rem;color:var(--muted)}
.refs{display:grid;grid-template-columns:repeat(auto-fit,minmax(14rem,1fr));gap:1.5rem}
.refs h3{margin-top:0}
.refs ul{list-style:none;padding:0;margin:0;display:grid;gap:.4rem}
.refs small{color:var(--muted)}
footer{margin-top:3rem;padding-bottom:3rem;color:var(--muted);font-size:.88rem}
footer p{margin:0;padding-top:1.5rem;border-top:1px solid var(--line)}
@media (max-width:720px){.bar nav{display:none}.hero{padding-top:2rem}.lede{font-size:1.02rem}.stats{display:grid;grid-template-columns:repeat(4,auto);gap:.75rem;justify-content:space-between}.stats dd{font-size:1.25rem}.stats dt{font-size:.72rem;line-height:1.25}.loop{grid-template-columns:repeat(2,1fr)}.topics li{grid-template-columns:2rem 1fr auto}.topics .w{grid-column:2/-1;grid-row:2}.adr li{grid-template-columns:3rem 1fr}.adr .st{grid-column:2}}
`;

type PageMeta = {
  title: string;
  path: string;
  description?: string;
  jsonLd?: Record<string, unknown>;
  noindex?: boolean;
};

const page = (meta: PageMeta, body: string, env: SiteEnv) => `<!doctype html>
<html lang="${SITE.language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${buildHead({ env, iconBase: '/lab/', ...meta })}
<style>${STYLES}</style>
</head>
<body>
<a class="skip" href="#labs">Skip to labs</a>
<header class="bar"><div>
<a class="crumb" href="/lab/">rohangautam.dev<span>/</span>lab</a>
${env === 'stage' ? '<span class="badge" title="develop branch">stage</span>' : ''}
<nav aria-label="Sections"><a href="/lab/#labs">Labs</a><a href="/lab/#curriculum">Curriculum</a><a href="/lab/#decisions">Decisions</a><a href="/lab/#references">References</a></nav>
</div></header>
${body}
<footer>
<p>Each lab is its own Cloudflare Worker at <code>/lab/&lt;app&gt;/</code>. A push to <code>develop</code> deploys stage, a merge to <code>main</code> deploys production, and only apps whose typecheck, lint, tests and build pass are listed here. This page is generated from <a href="${REPO}/blob/main/docs/TRACKER.md">TRACKER.md</a> and the ADRs at deploy time: one request, no JavaScript.</p>
</footer>
</body>
</html>
`;

const STATUS_CLASS: Record<Topic['status'], string> = {
  todo: 'pill',
  'in progress': 'pill progress',
  done: 'pill done',
};

function topicRow(t: Topic, live: ReadonlySet<string>): string {
  const active = t.status !== 'todo' ? ' class="active"' : '';
  const extra = t.extra ? `<span class="x">${inline(t.extra, live)}</span>` : '';
  return `<li${active}><span class="n">${escape(t.n ?? '')}</span><span class="t">${escape(t.title)}${extra}</span><span class="w">${inline(t.where, live)}</span><span class="${STATUS_CLASS[t.status]}">${t.status}</span></li>`;
}

function card(a: LabCard): string {
  return `<li class="card">
<h3><a href="/lab/${a.slug}/">${escape(a.title)}</a></h3>
${a.topic ? `<p>${escape(a.topic)}</p>` : ''}
<div class="meta"><span>/lab/${a.slug}/ <span aria-hidden="true">→</span></span><a href="${REPO}/tree/main/apps/${a.slug}">source</a></div>
</li>`;
}

function decisionRow(d: Decision): string {
  return `<li><span class="id">${d.id}</span><a href="${REPO}/blob/main/${d.path}">${escape(d.title)}</a><span class="st">${escape(d.status)}</span></li>`;
}

export function renderIndex({ apps, docs, env }: PageContext): string {
  const live = new Set(apps.map((a) => a.slug));
  const topics = [...docs.core, ...docs.special];
  const active = topics.filter((t) => t.status === 'in progress');
  const done = topics.filter((t) => t.status === 'done').length;

  const labs =
    apps.length === 0
      ? '<p class="empty">No lab is live yet. The next one starts from a topic in the curriculum below.</p>'
      : `<ul class="cards">\n${apps.map(card).join('\n')}\n</ul>`;

  return page(
    {
      title: `${SITE.name} – ${SITE.author}`,
      path: '/lab/',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: SITE.name,
        description: SITE.description,
        url: `${originFor(env)}/lab/`,
        inLanguage: SITE.language,
        author: AUTHOR_LD,
        isPartOf: { '@type': 'WebSite', name: SITE.author, url: originFor(env) },
        hasPart: apps.map((a) => ({
          '@type': 'WebApplication',
          name: a.title,
          url: `${originFor(env)}/lab/${a.slug}/`,
        })),
      },
    },
    `<main id="top">
<div class="hero">
<p class="eyebrow">System design practice · frontend</p>
<h1>Frontend Architecture Lab</h1>
<p class="lede">Architecture decisions are easier to judge when they run. Each lab here takes one question from the curriculum, builds the smallest app that answers it, measures the result and records the decision.</p>
<dl class="stats">
<div><dt>live labs</dt><dd>${apps.length}</dd></div>
<div><dt>topics in progress</dt><dd>${active.length}</dd></div>
<div><dt>topics done</dt><dd>${done}/${topics.length}</dd></div>
<div><dt>decisions recorded</dt><dd>${docs.decisions.length}</dd></div>
</dl>
</div>

<section id="labs" aria-labelledby="labs-h">
<h2 id="labs-h">Live labs</h2>
<p class="sub">Each opens at its own path. Every app here passed typecheck, lint, tests and build in its last deploy.</p>
${labs}
</section>

<section id="method" aria-labelledby="method-h">
<h2 id="method-h">How a lab works</h2>
<p class="sub">The same loop for every topic, so results compare across labs.</p>
<ol class="loop">
<li><b>Question</b><span>One topic, its drivers and constraints</span></li>
<li><b>Build</b><span>The smallest app that can answer it</span></li>
<li><b>Measure</b><span>Before and after numbers, with conditions</span></li>
<li><b>Decide</b><span>An ADR with the options weighed</span></li>
</ol>
</section>

<section id="curriculum" aria-labelledby="curriculum-h">
<h2 id="curriculum-h">Curriculum</h2>
<p class="sub">8 core modules and ${docs.special.length} special topics. Where the work lives: a lab here, or a branch of the production site.</p>
${active.length ? `<h3>Now</h3><ul class="now">${active.map((t) => `<li>${escape(t.title)}</li>`).join('')}</ul>` : ''}
<h3>Core modules</h3>
<ol class="topics">${docs.core.map((t) => topicRow(t, live)).join('')}</ol>
<h3>Special topics</h3>
<ul class="topics">${docs.special.map((t) => topicRow(t, live)).join('')}</ul>
</section>

<section id="decisions" aria-labelledby="decisions-h">
<h2 id="decisions-h">Decisions</h2>
<p class="sub">Architecture decision records for this lab: context, options and the trade-off taken.</p>
<ol class="adr">${docs.decisions.map(decisionRow).join('')}</ol>
</section>

<section id="references" aria-labelledby="references-h">
<h2 id="references-h">References</h2>
<div class="refs">
<div><h3>This lab</h3><ul>
<li><a href="${REPO}">Repository</a></li>
<li><a href="${REPO}/blob/main/docs/TRACKER.md">Practice tracker</a> <small>topic → where it lives</small></li>
<li><a href="${REPO}/blob/main/docs/architecture.mmd">C4 diagram</a> <small>context and containers</small></li>
<li><a href="${REPO}/blob/main/docs/curriculum/roadmap.txt">Curriculum</a> <small>full roadmap</small></li>
<li><a href="${REPO}/blob/main/docs/agents/GLOSSARY.md">Glossary</a></li>
</ul></div>
<div><h3>Live sites</h3><ul>
<li><a href="/">rohangautam.dev</a> <small>production site</small></li>
<li><a href="/dsa/">DSA playground</a> <small>problems, tests, visualizers</small></li>
<li><a href="/js/">JS fundamentals</a> <small>patterns, polyfills, utilities</small></li>
</ul></div>
<div><h3>Sibling repos</h3><ul>
<li><a href="${GH}/rohan-fullstack-lab">rohan-fullstack-lab</a> <small>production</small></li>
<li><a href="${GH}/data-structure-and-algorithm">data-structure-and-algorithm</a> <small>DSA</small></li>
<li><a href="${GH}/js-fundamentals">js-fundamentals</a> <small>pure JS</small></li>
</ul></div>
</div>
</section>
</main>`,
    env
  );
}

export function renderNotFound(path: string, env: SiteEnv): string {
  return page(
    { title: pageTitle('Lab not found'), path: '/lab/', noindex: true },
    `<main id="labs"><div class="hero">
<p class="eyebrow">404</p>
<h1>Lab not found</h1>
<p class="lede">Nothing is published at <code>${escape(path)}</code>. A lab only appears after its checks pass and it deploys.</p>
<p><a href="/lab/">See all labs</a></p>
</div></main>`,
    env
  );
}
