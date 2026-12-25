import { useEffect, useMemo, useRef, useState } from 'react';
import { BACKDROPS, isPlainWhite, startBackdrop, type BackdropId } from '../lib/backdrops';
import { evaluate } from '../lib/checks';
import { adjustCrop, cropRatios, minCropHeight, type Crop } from '../lib/crop';
import { encode, outputSize, PAPERS, printSheet, renderPhoto, replaceBackground, saveFile, sheetLayout, type PaperId } from '../lib/output';
import type { DocSpec } from '../lib/specs';
import { segment, type Mask } from '../lib/vision';
import { Mark } from './Icons';
import type { AppText } from './text';
import type { Shot } from './useGuide';

const FILE_NAMES: Record<string, string> = { 'passport-online': 'passport-photo', 'passport-mail': 'passport-photo', dv: 'dv-photo', ds160: 'visa-photo', uscis: 'uscis-photo' };

function fallbackCrop(w: number, h: number, aspect: number): Crop {
  const ch = Math.min(h, w / aspect);
  return { x: (w - ch * aspect) / 2, y: (h - ch) / 2, w: ch * aspect, h: ch };
}

export function Result({ shot, spec, baby, t, uploaded, whiten, onAgain, onNew }: {
  shot: Shot; spec: DocSpec; baby: boolean; t: AppText; uploaded: boolean; whiten: boolean; onAgain: () => void; onNew: () => void;
}) {
  const view = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [adj, setAdj] = useState({ zoom: 1, x: 0, y: 0 });
  const [backdrop, setBackdrop] = useState(() => startBackdrop(whiten ? 'white' : 'none'));
  const [cutFailed, setCutFailed] = useState(false);
  const [lines, setLines] = useState(true);
  const [cutting, setCutting] = useState(false);
  const cached = useRef<{ key: string; mask: Mask } | null>(null);
  const [file, setFile] = useState<Blob | null>(null);
  const [paper, setPaper] = useState<PaperId>('4x6');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const { image, reading } = shot;
  const changed = backdrop.id !== 'none';
  const verdict = useMemo(() => (reading?.face ? evaluate(reading, spec, { baby, skipWall: changed }) : null), [reading, spec, baby, changed]);
  const base = verdict?.crop ?? fallbackCrop(image.width, image.height, spec.aspect);
  const crop = adjustCrop(base, image.width, image.height, adj.zoom, adj.x * base.w, adj.y * base.h);
  const size = outputSize(crop, spec);
  const photo = useRef<HTMLCanvasElement | null>(null);
  const png = backdrop.id === 'clear';
  const pick = (id: BackdropId) => { setCutFailed(false); setBackdrop({ ...backdrop, id }); };

  useEffect(() => title.current?.focus({ preventScroll: true }), [saved]);

  const cropKey = [crop.x, crop.y, crop.w, crop.h, ...size].join();
  useEffect(() => {
    let on = true;
    const show = (out: HTMLCanvasElement) => {
      photo.current = out;
      const v = view.current!;
      [v.width, v.height] = size;
      v.getContext('2d')!.drawImage(out, 0, 0);
    };
    const finish = async (out: HTMLCanvasElement) => {
      show(out);
      const b = await encode(out, spec, png);
      if (on) setFile(b);
    };
    const plain = renderPhoto(image, crop, size);
    setFile(null);
    setCutting(changed);
    if (!changed || !photo.current) show(plain);
    // Wait for a slider to settle before doing the slow part.
    const id = setTimeout(async () => {
      if (!changed) return void finish(plain);
      try {
        if (cached.current?.key !== cropKey) {
          const small = renderPhoto(plain, { x: 0, y: 0, w: size[0], h: size[1] }, [512, Math.round((512 * size[1]) / size[0])]);
          const mask = await segment(small);
          if (!mask) throw new Error('No person found');
          cached.current = { key: cropKey, mask };
        }
        if (!on) return;
        const out = replaceBackground(plain, cached.current.mask, backdrop);
        setCutting(false);
        await finish(out);
      } catch {
        if (!on) return;
        setCutFailed(true);
        setBackdrop((b) => ({ ...b, id: 'none' }));
      }
    }, 90);
    return () => { on = false; clearTimeout(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cropKey, backdrop, image, spec]);

  const face = reading?.face ?? null;
  const at = (y: number) => ((y - crop.y) / crop.h) * 100;
  const ratio = face ? cropRatios(crop, face) : null;
  const within = (v: number, [a, b]: [number, number]) => v >= a - 0.004 && v <= b + 0.004;
  const headIn = ratio !== null && within(ratio.head, spec.head);
  const eyesIn = ratio !== null && within(ratio.eyes, spec.eyes);
  const pct = (v: number) => Math.round(v * 100);
  const words = (tip: keyof AppText['tips']) => ((baby && t.babyTips[tip]) || t.tips[tip])[1];
  const rows: { label: string; value: string; ok: boolean }[] = [];
  if (verdict && reading && ratio) {
    const r = ratio;
    const headOk = headIn;
    const lineOk = eyesIn;
    rows.push({ label: t.row.head, ok: headOk, value: headOk ? `${pct(r.head)}%` : `${pct(r.head)}%, ${t.range(pct(spec.head[0]), pct(spec.head[1]))}` });
    rows.push({ label: t.row.line, ok: lineOk, value: lineOk ? `${pct(r.eyes)}%` : `${pct(r.eyes)}%, ${t.range(pct(spec.eyes[0]), pct(spec.eyes[1]))}` });
    const pose = verdict.tips.eyes ?? verdict.tips.level;
    const bad = pose;
    rows.push({ label: t.row.eyes, ok: !bad, value: bad ? words(bad) : t.good.eyes });
    rows.push({ label: t.row.light, ok: verdict.pass.light, value: verdict.tips.light ? words(verdict.tips.light) : t.good.light });
    if (!changed && spec.official && reading.wall) {
      rows.push({ label: t.row.wall, ok: verdict.pass.wall, value: verdict.tips.wall ? words(verdict.tips.wall) : t.good.wall });
    }
  }
  if (changed && spec.official) {
    const white = isPlainWhite(backdrop);
    rows.push({ label: t.row.wall, ok: white, value: white ? `${t.backdrops[backdrop.id]}, ${t.replacedRow.toLowerCase()}` : t.notWhite });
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
        <div className="photo" style={{ aspectRatio: spec.aspect }}>
          <canvas ref={view} className={png ? 'photo-clear' : ''} role="img" aria-label={t.ready} />
          {lines && !saved && face && (
            <div className="rule" aria-hidden="true">
              <span className={`rule-eyes${eyesIn ? '' : ' off'}`} style={{ top: `${(1 - spec.eyes[1]) * 100}%`, height: `${(spec.eyes[1] - spec.eyes[0]) * 100}%` }}><b>{t.lines.eyes}</b></span>
              <span className="rule-eye" style={{ top: `${at(face.eyeY)}%` }} />
              <span className={`rule-line${headIn ? '' : ' off'}`} style={{ top: `${at(face.crown)}%` }}><b>{t.lines.crown}</b></span>
              <span className={`rule-line rule-chin${headIn ? '' : ' off'}`} style={{ top: `${at(face.chin)}%` }}><b>{t.lines.chin}</b></span>
            </div>
          )}
        </div>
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
                <button type="button" className="btn" disabled={busy || cutting} onClick={saveSheet}>{t.saveSheet}</button>
              </details>
            )}
            <button type="button" className="btn btn-text" onClick={onNew}>{t.newPhoto}</button>
          </>
        ) : (
          <>
            <h1 ref={title} tabIndex={-1}>{!verdict ? t.byEye : problems === 0 ? t.ready : problems === 1 ? t.fixOne : t.fixMany}</h1>
            {verdict && <label className="toggle"><input type="checkbox" checked={lines} onChange={(e) => setLines(e.target.checked)} /><span>{t.guides}</span><span className="small">{t.guidesNote}</span></label>}
            {!verdict && <p className="soft">{t.byEyeWhy}</p>}
            <ul className="rows">
              {rows.map((r) => (
                <li key={r.label} className={r.ok ? '' : 'bad'}><Mark ok={r.ok} /><span>{r.label}</span><span>{r.value}</span></li>
              ))}
            </ul>
            <fieldset className="swatches">
              <legend>{t.backdrop}: <span className="soft">{cutting ? t.cutting : t.backdrops[backdrop.id]}</span></legend>
              {BACKDROPS.map((b) => (
                <label key={b.id} title={t.backdrops[b.id]}>
                  <input type="radio" name="backdrop" checked={backdrop.id === b.id} onChange={() => pick(b.id)} />
                  <span className={`sw sw-${b.id}`} style={b.colors.length ? { background: `linear-gradient(135deg, ${b.colors[0]}, ${b.colors[b.colors.length - 1]})` } : undefined} />
                  <span className="sr">{t.backdrops[b.id]}</span>
                </label>
              ))}
            </fieldset>
            {cutFailed && <p role="alert" className="alert">{t.cutFail}</p>}
            {backdrop.id === 'custom' && (
              <label className="field field-row" htmlFor="bg-color"><span>{t.customColor}</span><input id="bg-color" type="color" value={backdrop.color} onChange={(e) => setBackdrop({ ...backdrop, color: e.target.value })} /></label>
            )}
            {changed && spec.official && <p className="small">{t.editNote}</p>}
            {changed && (
              <details>
                <summary>{t.refine}</summary>
                {([['feather', t.feather, 0, 10, 0.5], ['cut', t.cut, 0.25, 0.85, 0.01], ...(backdrop.id === 'blur' ? [['blur', t.blur, 1, 10, 0.5] as const] : [])] as const).map(([k, label, min, max, step]) => (
                  <label className="field" key={k} htmlFor={`bg-${k}`}>
                    <span>{label}</span>
                    <input id={`bg-${k}`} type="range" min={min} max={max} step={step} value={backdrop[k]} onChange={(e) => setBackdrop({ ...backdrop, [k]: Number(e.target.value) })} />
                  </label>
                ))}
              </details>
            )}
            {spec.official && <p className="small">{changed ? t.replaced : t.untouched} {t.self}</p>}
            {byMail && print}
            {fine || !verdict ? (
              <>
                <button type="button" className={main} disabled={busy || cutting} onClick={byMail ? saveSheet : savePhoto}>{byMail ? t.saveSheet : t.save}</button>
                {byMail && <button type="button" className="btn" disabled={busy || cutting} onClick={savePhoto}>{t.saveSingle}</button>}
                <button type="button" className="btn btn-text" onClick={onAgain}>{uploaded ? t.other : t.another}</button>
              </>
            ) : (
              <>
                <button type="button" className={main} onClick={onAgain}>{uploaded ? t.other : t.another}</button>
                <button type="button" className="btn btn-text" disabled={busy || cutting} onClick={byMail ? saveSheet : savePhoto}>{t.saveAnyway}</button>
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
