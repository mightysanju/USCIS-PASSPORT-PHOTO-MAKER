import type { ReactNode } from 'react';
import { Arrow, Logo, Mark, Ring } from '../app/Icons';
import { APP_TEXT } from '../app/text';
import { CHECKS } from '../lib/checks';
import { asset, href, type Lang, type PageId } from '../site';
import { CHROME, GUIDES, HOME, type GuideId } from './content';
import { FORMS, USCIS_NOTICE, USCIS_TEXT } from './uscis';

/** These pages are written to plain HTML at build time and ship no React code. */

function Frame({ lang, page, children }: { lang: Lang; page: PageId; children: ReactNode }) {
  const c = CHROME[lang];
  const other = lang === 'en' ? 'es' : 'en';
  return (
    <div className="site">
      <a className="skip" href="#main">{c.skip}</a>
      <div className="glow" />
      <header className="site-top">
        <div className="bar glass">
          <a className="logo" href={href('home', lang)}><Logo />ClearPass</a>
          <nav aria-label={c.navLabel}>
            {(Object.keys(c.nav) as (keyof typeof c.nav)[]).map((id) => (
              <a key={id} href={href(id, lang)} aria-current={id === page ? 'page' : undefined}>{c.nav[id]}</a>
            ))}
          </nav>
          <a className="lang" href={href(page, other)} hrefLang={other} lang={other}>{c.other}</a>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer>
        <div className="wrap">
          <p>{c.footer}</p>
          <nav aria-label="Footer">
            {(['privacy', 'terms', 'about'] as const).map((id) => <a key={id} href={href(id, lang)}>{c.names[id]}</a>)}
          </nav>
        </div>
      </footer>
    </div>
  );
}

const Faqs = ({ items }: { items: readonly (readonly string[])[] }) => (
  <div className="faqs">{items.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}</div>
);

const Portrait = ({ alt }: { alt: string }) => <img src={asset('portrait.svg')} width="600" height="900" alt={alt} />;

function Phone({ step, lang }: { step: 0 | 1 | 2; lang: Lang }) {
  const t = APP_TEXT[lang];
  return (
    <div className={`phone phone-${step}`} aria-hidden="true">
      <div className="phone-view"><Portrait alt="" />{step === 1 && <Ring lit={[true, true, true, true, false]} />}</div>
      <div className="phone-panel glass">
        <strong>{[t.pickTitle, t.hold, t.ready][step]}</strong>
        {step === 0 && <ul className="rows">{(['passport-online', 'passport-mail', 'ds160', 'dv'] as const).map((d) => <li key={d}><span>{t.docs[d][0]}</span></li>)}</ul>}
        {step === 1 && <ul className="bars">{CHECKS.map((c, i) => <li key={c} className={i < 4 ? 'on' : ''}>{t.checks[c]}</li>)}</ul>}
        {step === 2 && <><ul className="rows">{(['eyes', 'light', 'wall'] as const).map((k) => <li key={k}><Mark /><span>{t.row[k]}</span></li>)}</ul><span className="btn btn-main">{t.save}</span></>}
      </div>
    </div>
  );
}

export function Home({ lang }: { lang: Lang }) {
  const h = HOME[lang];
  const app = href('app', lang);
  return (
    <Frame lang={lang} page="home">
      <section className="hero wrap">
        <div>
          <h1>{h.h1}</h1>
          <p className="lead">{h.intro}</p>
          <div className="actions"><a className="btn btn-main" href={app}>{h.start}<Arrow /></a><a className="btn" href={`${app}?upload`}>{h.check}</a></div>
          <p className="small">{h.fine}</p>
        </div>
        <div className="booth">
          <div className="booth-oval"><Portrait alt={CHROME[lang].heroAlt} /></div>
          <Ring lit={[true, true, true, true, true]} />
          {h.tags.map(([a, b], i) => <div key={a} className={`tag tag-${i} glass`}><Mark size={24} /><span><b>{a}</b>{b}</span></div>)}
        </div>
      </section>
      <section className="wrap">
        <h2>{h.pick}</h2>
        <div className="cards">{h.cards.map(([a, b, q]) => <a key={q} className="card glass" href={app + q}><Arrow /><span><b>{a}</b>{b}</span></a>)}</div>
        <p className="soft">{h.also}</p>
      </section>
      <section className="flow">
        <div className="wrap">
          <div className="split"><h2>{h.flow}</h2><p className="soft">{h.flowText}</p></div>
          <ol className="steps">{h.steps.map(([a, b], i) => <li key={a}><Phone step={i as 0 | 1 | 2} lang={lang} /><h3>{a}</h3><p className="soft">{b}</p></li>)}</ol>
        </div>
      </section>
      <section className="wrap features">
        {h.features.map(([a, b, link, to]) => (
          <div key={a} className="feature glass"><h2>{a}</h2><p>{b}</p>{to && <a href={href(to as PageId, lang)}>{link}</a>}</div>
        ))}
      </section>
      <section className="wrap split top"><h2>{h.faqTitle}</h2><Faqs items={h.faqs} /></section>
    </Frame>
  );
}

const LINKED: GuideId[] = ['passport', 'ds160', 'dv', 'uscis', 'baby', 'print'];

export function GuidePage({ lang, id }: { lang: Lang; id: GuideId }) {
  const g = GUIDES[lang][id];
  const c = CHROME[lang];
  const u = USCIS_TEXT[lang];
  const plain = id === 'privacy' || id === 'terms' || id === 'about';
  return (
    <Frame lang={lang} page={id}>
      <section className={`wrap guide-hero${plain || id === 'uscis' ? ' solo' : ''}`}>
        <div>
          <h1>{g.h1}</h1>
          <p className="lead">{g.intro}</p>
          {g.cta && <div className="actions"><a className="btn btn-main" href={href('app', lang) + g.cta.query}>{g.cta.label}<Arrow /></a></div>}
        </div>
        {!plain && id !== 'uscis' && <div className="example"><div><Portrait alt={c.imageAlt} /></div></div>}
      </section>
      <div className="wrap guide">
        <article>
          {g.facts && (
            <section className="facts glass"><h2>{g.facts.title}</h2><dl>{g.facts.rows.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></section>
          )}
          {id === 'uscis' && (
            <section className="facts glass">
              <h2>{c.yourForm}</h2>
              {[true, false].map((fresh) => (
                <div key={String(fresh)} className="forms">
                  <h3>{fresh ? u.freshTitle : u.reuseTitle}</h3>
                  <p>{fresh ? u.fresh : u.reuse}</p>
                  <ul>{FORMS.filter((f) => f.fresh === fresh).map((f) => <li key={f.code}><b>{f.code}</b> {f.name[lang]}</li>)}</ul>
                </div>
              ))}
              <a href={USCIS_NOTICE}>{u.notice}</a>
            </section>
          )}
          {g.sections.map((s) => (
            <section key={s.h}><h2>{s.h}</h2>{s.p && <p>{s.p}</p>}{s.list && <ul className="tips">{s.list.map((li) => <li key={li}><Mark />{li}</li>)}</ul>}</section>
          ))}
          {g.faqs && <section><h2>{c.questions}</h2><Faqs items={g.faqs} /></section>}
          {g.source && <p>{c.source}: <a href={g.source.url}>{g.source.label}</a></p>}
        </article>
        <aside><nav className="glass" aria-label={c.related}><h2>{c.related}</h2>{LINKED.filter((p) => p !== id).map((p) => <a key={p} href={href(p, lang)}>{c.names[p]}</a>)}</nav></aside>
      </div>
    </Frame>
  );
}

export const Missing = () => (
  <Frame lang="en" page="home"><section className="wrap guide-hero solo"><div><h1>{CHROME.en.missing[0]}</h1><p className="lead">{CHROME.en.missing[1]}</p><div className="actions"><a className="btn btn-main" href={href('home', 'en')}>{CHROME.en.missing[2]}</a></div></div></section></Frame>
);
