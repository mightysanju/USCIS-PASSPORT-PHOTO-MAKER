import { useEffect, useMemo, useRef, useState } from 'react';
import { evaluate } from '../lib/checks';
import { adjustCrop, cropRatios, minCropHeight, type Crop } from '../lib/crop';
import { encode, outputSize, PAPERS, printSheet, renderPhoto, saveFile, sheetLayout, type Backdrop, type PaperId } from '../lib/output';
import type { DocSpec } from '../lib/specs';
import { segment, type Mask } from '../lib/vision';
import { Mark } from './Icons';
import type { AppText } from './text';
import type { Shot } from './useGuide';

const FILE_NAMES: Record<string, string> = { 'passport-online': 'passport-photo', 'passport-mail': 'passport-photo', dv: 'dv-photo', ds160: 'visa-photo' };
const SWATCHES = ['none', '#ffffff', '#d9dce1', '#1f2a37', 'transparent'] as const;

function fallbackCrop(w: number, h: number, aspect: number): Crop {
  const ch = Math.min(h, w / aspect);
  return { x: (w - ch * aspect) / 2, y: (h - ch) / 2, w: ch * aspect, h: ch };
}

export function Result({ shot, spec, baby, t, uploaded, onAgain, onNew }: {
  shot: Shot; spec: DocSpec; baby: boolean; t: AppText; uploaded: boolean; onAgain: () => void; onNew: () => void;
}) {
  const view = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [adj, setAdj] = useState({ zoom: 1, x: 0, y: 0 });
  const [backdrop, setBackdrop] = useState<(typeof SWATCHES)[number]>('none');
  const [mask, setMask] = useState<Mask | null>(null);
  const [file, setFile] = useState<Blob | null>(null);
  const [paper, setPaper] = useState<PaperId>('4x6');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const { image, reading } = shot;
  const verdict = useMemo(() => (reading?.face ? evaluate(reading, spec, { baby }) : null), [reading, spec, baby]);
  const base = verdict?.crop ?? fallbackCrop(image.width, image.height, spec.aspect);
  const crop = adjustCrop(base, image.width, image.height, adj.zoom, adj.x * base.w, adj.y * base.h);
  const size = outputSize(crop, spec);
  const photo = useRef<HTMLCanvasElement | null>(null);
  const png = backdrop === 'transparent';

  useEffect(() => title.current?.focus({ preventScroll: true }), [saved]);

  useEffect(() => {
    if (backdrop === 'none' || mask) return;
    let on = true;
    const c = document.createElement('canvas');
    const k = Math.min(1, 1024 / Math.max(image.width, image.height));
    c.width = Math.round(image.width * k);
    c.height = Math.round(image.height * k);
    c.getContext('2d')!.drawImage(image, 0, 0, c.width, c.height);
    segment(c).then((m) => on && setMask(m), () => on && setBackdrop('none'));
    return () => { on = false; };
  }, [backdrop, mask, image]);

  const key = `${crop.x},${crop.y},${crop.w},${crop.h},${size},${backdrop},${!!mask}`;
  useEffect(() => {
    const fill: Backdrop = spec.official || backdrop === 'none' ? null : backdrop;
    const out = renderPhoto(image, crop, size, fill, mask);
    photo.current = out;
    const v = view.current!;
    [v.width, v.height] = size;
    v.getContext('2d')!.drawImage(out, 0, 0);
    setFile(null);
    let on = true;
    const id = setTimeout(() => encode(out, spec, png).then((b) => on && setFile(b)), 150);
    return () => { on = false; clearTimeout(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, image, spec]);

  const pct = (v: number) => Math.round(v * 100);
  const words = (tip: keyof AppText['tips']) => ((baby && t.babyTips[tip]) || t.tips[tip])[1];
  const rows: { label: string; value: string; ok: boolean }[] = [];
  if (verdict && reading?.face) {
    const r = cropRatios(crop, reading.face);
    const headOk = pct(r.head) >= pct(spec.head[0]) && pct(r.head) <= pct(spec.head[1]);
    const lineOk = pct(r.eyes) >= pct(spec.eyes[0]) && pct(r.eyes) <= pct(spec.eyes[1]);
    rows.push({ label: t.row.head, ok: headOk, value: headOk ? `${pct(r.head)}%` : `${pct(r.head)}%, ${t.range(pct(spec.head[0]), pct(spec.head[1]))}` });
    const pose = verdict.tips.eyes ?? verdict.tips.level;
    const edge = verdict.tips.distance;
    const framing = !lineOk ? (edge && edge !== 'closer' ? edge : 'center') : undefined;
    const bad = pose ?? framing;
    rows.push({ label: t.row.eyes, ok: !bad, value: bad ? words(bad) : t.good.eyes });
    rows.push({ label: t.row.light, ok: verdict.pass.light, value: verdict.tips.light ? words(verdict.tips.light) : t.good.light });
    if (spec.official && reading.wall) {
      rows.push({ label: t.row.wall, ok: verdict.pass.wall, value: verdict.tips.wall ? words(verdict.tips.wall) : t.good.wall });
    }
  }
  if (crop.h < minCropHeight(1e5, 1e5, spec) * 0.8) rows.push({ label: t.row.size, ok: false, value: t.lowRes });
  if (file) {
    const kb = Math.max(1, Math.round(file.size / 1000));
    const fits = kb <= (spec.maxKB ?? Infinity) && file.size >= (spec.minKB ?? 0) * 1024;
    rows.push({ label: t.row.file, ok: fits, value: `${png ? 'PNG' : 'JPG'}, ${size[0]} × ${size[1]}, ${kb} KB` });
  }
  const problems = rows.filter((r) => !r.ok).length;
  const fine = verdict !== null && problems === 0;
  const name = FILE_NAMES[spec.id] ?? `${spec.id}-photo`;

  const run = async (job: () => Promise<boolean>) => {
    setBusy(true);
    try {
      if (await job()) setSaved(true);
    } finally {
      setBusy(false);
    }
  };
  const savePhoto = () => run(async () => saveFile(file ?? (await encode(photo.current!, spec, png)), `${name}.${png ? 'png' : 'jpg'}`));
  const saveSheet = () => run(async () => saveFile(await printSheet(photo.current!, paper, spec.printMm!), `${name}-sheet-${paper}.jpg`));

  const main = 'btn btn-main';
  const print = spec.printMm && (
    <div className="stack">
      <label className="field" htmlFor="paper">
        <span>{t.paper}</span>
        <select id="paper" value={paper} onChange={(e) => setPaper(e.target.value as PaperId)}>
          {PAPERS.map((p) => (
            <option key={p} value={p}>{t.papers[p]}{p === '4x6-2' ? '' : `, ${t.count(sheetLayout(p, spec.printMm!).cells.length)}`}</option>
          ))}
        </select>
      </label>
      <p className="small">{t.printTip}</p>
    </div>
  );
  const byMail = spec.id === 'passport-mail';

  return (
    <>
      <div className="stage stage-done">
        <canvas ref={view} className={`photo${png ? ' photo-clear' : ''}`} style={{ aspectRatio: spec.aspect }} role="img" aria-label={t.ready} />
      </div>
      <section className="panel glass" key={saved ? 'saved' : 'done'}>
        {saved ? (
          <>
            <h1 ref={title} tabIndex={-1} className="with-mark"><Mark size={30} />{t.saved}</h1>
            <p className="soft">{t.next[spec.id] ?? t.nextOther}</p>
            {spec.site && <a className={main} href={`https://${spec.site}`}>{t.open} {spec.site}</a>}
            {print && (
              <details open={byMail}>
                <summary>{t.printTitle}</summary>
                {print}
                <button type="button" className="btn" disabled={busy} onClick={saveSheet}>{t.saveSheet}</button>
              </details>
            )}
            <button type="button" className="btn btn-text" onClick={onNew}>{t.newPhoto}</button>
          </>
        ) : (
          <>
            <h1 ref={title} tabIndex={-1}>{!verdict ? t.byEye : problems === 0 ? t.ready : problems === 1 ? t.fixOne : t.fixMany}</h1>
            {!verdict && <p className="soft">{t.byEyeWhy}</p>}
            <ul className="rows">
              {rows.map((r) => (
                <li key={r.label} className={r.ok ? '' : 'bad'}><Mark ok={r.ok} /><span>{r.label}</span><span>{r.value}</span></li>
              ))}
            </ul>
            {!spec.official && (
              <fieldset className="swatches">
                <legend>{t.backdrop}</legend>
                {SWATCHES.map((s) => (
                  <label key={s} title={t.backdrops[s]}>
                    <input type="radio" name="backdrop" checked={backdrop === s} onChange={() => setBackdrop(s)} />
                    <span className={`sw sw-${s.replace('#', '')}`} style={s[0] === '#' ? { background: s } : undefined} />
                    <span className="sr">{t.backdrops[s]}</span>
                  </label>
                ))}
              </fieldset>
            )}
            {spec.official && <p className="small">{t.untouched} {t.self}</p>}
            {byMail && print}
            {fine || !verdict ? (
              <>
                <button type="button" className={main} disabled={busy} onClick={byMail ? saveSheet : savePhoto}>{byMail ? t.saveSheet : t.save}</button>
                {byMail && <button type="button" className="btn" disabled={busy} onClick={savePhoto}>{t.saveSingle}</button>}
                <button type="button" className="btn btn-text" onClick={onAgain}>{uploaded ? t.other : t.another}</button>
              </>
            ) : (
              <>
                <button type="button" className={main} onClick={onAgain}>{uploaded ? t.other : t.another}</button>
                <button type="button" className="btn btn-text" disabled={busy} onClick={byMail ? saveSheet : savePhoto}>{t.saveAnyway}</button>
              </>
            )}
            <details>
              <summary>{t.adjust}</summary>
              {([['zoom', t.zoom, 0.7, 1.5], ['y', t.upDown, -0.3, 0.3], ['x', t.leftRight, -0.3, 0.3]] as const).map(([k, label, min, max]) => (
                <label className="field" key={k} htmlFor={`adj-${k}`}>
                  <span>{label}</span>
                  <input id={`adj-${k}`} type="range" min={min} max={max} step={0.01} value={adj[k]} onChange={(e) => setAdj({ ...adj, [k]: Number(e.target.value) })} />
                </label>
              ))}
            </details>
            {spec.official && <p className="small">{t.final}</p>}
          </>
        )}
      </section>
    </>
  );
}
