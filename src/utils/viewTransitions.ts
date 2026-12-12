import { flushSync } from 'react-dom';

let cachedCanTransitionDisplay: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedCanTransitionDisplay !== undefined) return cachedCanTransitionDisplay;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    cachedCanTransitionDisplay = false;
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedCanTransitionDisplay = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedCanTransitionDisplay;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

export async function closeDialogWithTransition(dialog: HTMLDialogElement): Promise<void> {
  if (!dialog.open) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion && !supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((resolve) => window.setTimeout(resolve, 350)),
      ]);
    }
    dialog.removeAttribute('data-closing');
  }

  if (dialog.open) {
    dialog.close();
  }
}

export function runViewTransition(update: () => void, onDone?: () => void): void {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const docWithVT = document as Document & {
    startViewTransition?: (cb: () => void) => {
      ready?: Promise<void>;
      updateCallbackDone?: Promise<void>;
      finished: Promise<void>;
    };
  };

  if (prefersReducedMotion || typeof docWithVT.startViewTransition !== 'function') {
    update();
    if (onDone) {
      window.requestAnimationFrame(onDone);
    }
    return;
  }

  const transition = docWithVT.startViewTransition(() => {
    flushSync(update);
  });

  transition.ready?.catch(() => {});
  transition.updateCallbackDone?.catch(() => {});
  transition.finished
    .catch(() => {})
    .finally(() => {
      onDone?.();
    });
}
