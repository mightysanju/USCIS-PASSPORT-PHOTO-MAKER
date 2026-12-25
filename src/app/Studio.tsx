import { useEffect, useRef, useState } from 'react';
import { CHECKS, GUIDE } from '../lib/checks';
import { openPhoto } from '../lib/output';
import { isDocId, SPECS, type DocId } from '../lib/specs';
import { loadVision, read } from '../lib/vision';
import { FORMS, USCIS_NOTICE, USCIS_TEXT } from '../pages/uscis';
import { asset, href, type Lang } from '../site';
import { Back, Down, Flip, Lock, Ring } from './Icons';
import { Result } from './Result';
import { APP_TEXT } from './text';
import { useGuide, type Shot } from './useGuide';

type Stage = 'pick' | 'uscis' | 'live' | 'opening' | 'done';
const MAIN: DocId[] = ['passport-online', 'passport-mail', 'ds160', 'dv'];
/** Background problems that choosing a white background solves. */
const WALL_TIPS = ['wallColor', 'wallShadow', 'dark'];
const MORE: DocId[] = ['india', 'uk', 'canada', 'linkedin', 'resume', 'social'];

function chime() {
  const ctx = new AudioContext();
  [880, 1320, 1760, 1320].forEach((f, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const at = ctx.currentTime + i * 0.14;
    osc.frequency.value = f;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.32);
    osc.connect(gain).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + 0.34);
  });
  setTimeout(() => void ctx.close(), 1200);
}

export function Studio({ lang }: { lang: Lang }) {
  const t = APP_TEXT[lang];
  const u = USCIS_TEXT[lang];
  const [stage, setStage] = useState<Stage>('pick');
  const [doc, setDoc] = useState<DocId>('passport-online');
  const [baby, setBaby] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [shot, setShot] = useState<Shot | null>(null);
  const [whiten, setWhiten] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(FORMS[0].code);
  const video = useRef<HTMLVideoElement>(null);
  const oval = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const spec = SPECS[doc];

  const guide = useGuide({
    on: stage === 'live', spec, baby, skipWall: whiten, video, oval,
    onShot: (s) => { setShot(s); setStage('done'); },
  });

  // Links such as ?for=ds160 or ?for=passport-online&who=baby go straight to the camera.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const want = q.get('for');
    if (q.get('who') === 'baby') setBaby(true);
    if (q.has('upload')) setUploading(true);
    if (isDocId(want)) {
      setDoc(want);
      if (!q.has('upload')) setStage('live');
    }
    loadVision().catch(() => {});
  }, []);

  useEffect(() => {
    if (stage === 'pick' || stage === 'uscis') title.current?.focus({ preventScroll: true });
  }, [stage]);

  const choose = (id: DocId) => {
    setDoc(id);
    setError('');
    setWhiten(false);
    if (uploading) picker.current?.click();
    else setStage('live');
  };

  const openFile = async (file: File) => {
    setError('');
    setStage('opening');
    try {
      const image = await openPhoto(file);
      const r = await read(image, image.width, image.height).catch(() => ({ reading: null, mask: null }));
      setShot({ image, ...r });
      setStage('done');
    } catch {
      setError(t.badFile);
      setStage('pick');
    }
  };

  const again = () => (uploading ? picker.current?.click() : setStage('live'));
  const restart = () => { setUploading(false); setWhiten(false); setStage('pick'); };

  const live = stage === 'live';
  const tipText = guide.tip && ((baby && t.babyTips[guide.tip]) || t.tips[guide.tip]);
  const [say, why] = guide.shooting ? [t.got, t.gotWhy]
    : guide.state === 'starting' ? [t.starting, t.startingWhy]
    : guide.state === 'loading' ? [t.loading, t.loadingWhy]
    : guide.state === 'manual' ? [t.manual, t.manualWhy]
    : guide.state === 'denied' ? [t.camDenied, t.camDeniedWhy]
    : guide.state === 'none' ? [t.camNone, t.camNoneWhy]
    : tipText ?? [t.hold, t.holdWhy];
  const camOn = guide.state === 'live' || guide.state === 'manual' || guide.state === 'loading';
  const camOff = guide.state === 'denied' || guide.state === 'none';
  const pickedForm = FORMS.find((f) => f.code === form)!;

  const option = (id: DocId) => (
    <li key={id}><button type="button" onClick={() => choose(id)}><span>{t.docs[id][0]}</span><span>{t.docs[id][1]}</span></button></li>
  );

  return (
    <main className={`app app-${stage}`}>
      <input
        ref={picker} type="file" accept="image/*,.heic,.heif" hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) { setUploading(true); setWhiten(false); void openFile(f); }
        }}
      />
      <header className="app-top">
        <a className="round glass" href={href('home', lang)} aria-label={t.back}><Back /></a>
        {(live || stage === 'done') && (
          <button type="button" className="chip glass" onClick={restart}><span className="sr">{t.change}: </span>{t.docs[doc][0]}<Down /></button>
        )}
        {live && camOn ? <button type="button" className="round glass" onClick={guide.flip} aria-label={t.flip}><Flip /></button> : <span className="round" />}
      </header>

      {stage === 'done' && shot ? (
        <Result key={String(shot.image.width) + (shot.reading?.face?.cx ?? 0)} shot={shot} spec={spec} baby={baby} t={t} uploaded={uploading} whiten={whiten} onAgain={again} onNew={restart} />
      ) : (
        <>
          <div className="stage">
            {live ? (
              <video ref={video} className={guide.mirrored ? 'mirror' : ''} playsInline muted />
            ) : (
              <img src={asset('portrait.svg')} alt="" />
            )}
            <div ref={oval} className="oval">
              {live && !camOff && (
                <div className={`lines${guide.pass.distance || guide.shooting ? ' on' : ''}`} aria-hidden="true">
                  <span className="line" style={{ top: `${GUIDE.crown * 100}%` }}><b>{t.lines.crown}</b></span>
                  <span className="line line-eyes" style={{ top: `${(GUIDE.eyes - GUIDE.eyeSlack / 2) * 100}%`, height: `${GUIDE.eyeSlack * 100}%` }}><b>{t.lines.eyes}</b></span>
                  <span className="line" style={{ top: `${GUIDE.chin * 100}%` }}><b>{t.lines.chin}</b></span>
                </div>
              )}
            </div>
            {live && !camOff && <Ring lit={CHECKS.map((c) => guide.shooting || guide.pass[c])} />}
            {guide.shooting && live && <div className="flash" />}
          </div>

          {stage === 'pick' && (
            <section className="panel glass" key="pick">
              <h1 ref={title} tabIndex={-1}>{uploading ? t.uploadTitle : t.pickTitle}</h1>
              {error && <p role="alert" className="alert">{error}</p>}
              <fieldset className="seg">
                <legend className="sr">{t.who}</legend>
                <label><input type="radio" name="who" checked={!baby} onChange={() => setBaby(false)} /><span>{t.adult}</span></label>
                <label><input type="radio" name="who" checked={baby} onChange={() => setBaby(true)} /><span>{t.baby}</span></label>
              </fieldset>
              <ul className="options">
                {MAIN.map(option)}
                <li><button type="button" onClick={() => setStage('uscis')}><span>{t.uscis}</span><span>{t.uscisHint}</span></button></li>
              </ul>
              <details><summary>{t.more}</summary><ul className="options">{MORE.map(option)}</ul></details>
              <details className="promise"><summary><Lock />{t.privacy}</summary><p className="small">{t.privacyMore}</p></details>
            </section>
          )}

          {stage === 'uscis' && (
            <section className="panel glass" key="uscis">
              <h1 ref={title} tabIndex={-1}>{u.title}</h1>
              <p className="soft">{u.lead}</p>
              <label className="field" htmlFor="form">
                <span>{u.form}</span>
                <select id="form" value={form} onChange={(e) => setForm(e.target.value)}>
                  {FORMS.map((f) => <option key={f.code} value={f.code}>{f.code}, {f.name[lang]}</option>)}
                </select>
              </label>
              <div aria-live="polite" className="answer">
                <h2>{pickedForm.fresh ? u.freshTitle : u.reuseTitle}</h2>
                <p>{pickedForm.fresh ? u.fresh : u.reuse}</p>
              </div>
              <p className="small">{u.follow} <a href={USCIS_NOTICE}>{u.notice}</a></p>
              <button type="button" className="btn btn-main" onClick={() => choose('uscis')}>{u.make}</button>
              <button type="button" className="btn btn-text" onClick={restart}>{u.other}</button>
            </section>
          )}

          {stage === 'opening' && (
            <section className="panel glass coach" key="opening" role="status"><h1>{t.opening}</h1></section>
          )}

          {live && (
            <section className="panel glass coach" key="live">
              <div aria-live="polite"><h1>{say}</h1><p className="soft">{why}</p></div>
              {!camOff && (
                <ul className="bars">
                  {CHECKS.map((c) => <li key={c} className={guide.pass[c] || guide.shooting ? 'on' : ''}>{c === 'wall' && baby ? t.sheet : t.checks[c]}</li>)}
                </ul>
              )}
              {guide.state === 'live' && spec.official && !guide.shooting && (whiten || (guide.tip && WALL_TIPS.includes(guide.tip))) && (
                <button type="button" className={`btn${whiten ? ' btn-on' : ''}`} aria-pressed={whiten} onClick={() => setWhiten(!whiten)}>{whiten ? t.whitening : t.whiten}</button>
              )}
              {camOff ? (
                <>
                  <button type="button" className="btn btn-main" onClick={() => picker.current?.click()}>{t.upload}</button>
                  <button type="button" className="btn btn-text" onClick={guide.retry}>{t.retry}</button>
                </>
              ) : (
                <div className="pair">
                  {camOn && <button type="button" className="btn" disabled={guide.shooting} onClick={guide.take}>{t.shutter}</button>}
                  {baby && camOn
                    ? <button type="button" className="btn" onClick={chime}>{t.sound}</button>
                    : <button type="button" className="btn btn-text" onClick={() => picker.current?.click()}>{t.upload}</button>}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </main>
  );
}
