import React, { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';

interface StudioToastProps {
  message: string | null;
  suppressed?: boolean;
  regionLabel: string;
  dismissLabel: string;
  onDismiss: () => void;
}

export const StudioToast: React.FC<StudioToastProps> = ({
  message,
  suppressed = false,
  regionLabel,
  dismissLabel,
  onDismiss,
}) => {
  const toastRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focusedInside, setFocusedInside] = useState(false);
  const [liveText, setLiveText] = useState('');

  const supportsPopover =
    typeof HTMLElement !== 'undefined' &&
    Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover');

  useEffect(() => {
    const el = toastRef.current;
    if (!el) return;

    if (!message || suppressed) {
      try {
        if (supportsPopover && el.matches(':popover-open')) {
          el.hidePopover?.();
        }
      } catch {
        // Ignore popover close errors
      }
      return;
    }

    const docWithNotify = document as unknown as { ariaNotify?: (msg: string) => void };
    if (typeof docWithNotify.ariaNotify === 'function') {
      docWithNotify.ariaNotify(message);
    } else {
      setLiveText('');
      window.setTimeout(() => setLiveText(message), 20);
    }

    try {
      if (supportsPopover && !el.matches(':popover-open')) {
        el.showPopover?.();
      }
    } catch {
      // Ignore popover open errors
    }
  }, [message, suppressed, supportsPopover]);

  useEffect(() => {
    if (!message || suppressed || hovered || focusedInside) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [message, suppressed, hovered, focusedInside, onDismiss]);

  const handleDismiss = () => {
    const el = toastRef.current;
    const wasFocusedInside = el && el.contains(document.activeElement);
    onDismiss();
    if (wasFocusedInside && previousFocusRef.current?.isConnected) {
      previousFocusRef.current.focus();
    }
  };

  return (
    <div role="region" aria-label={regionLabel}>
      <p className="sr-only" role="status" aria-live="polite">
        {liveText}
      </p>

      <div
        ref={toastRef}
        {...({ popover: 'manual' } as Record<string, string>)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => {
          if (!toastRef.current?.contains(previousFocusRef.current)) {
            previousFocusRef.current = document.activeElement as HTMLElement | null;
          }
          setFocusedInside(true);
        }}
        onBlurCapture={(e) => {
          if (!toastRef.current?.contains(e.relatedTarget as Node | null)) {
            setFocusedInside(false);
          }
        }}
        className={`studio-toast max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-xl border border-[#ededed]/15 bg-[#19191b]/95 px-3.5 py-2.5 text-xs text-[#ededed] shadow-[0_16px_40px_rgba(0,0,0,0.65)] backdrop-blur-md ${
          !supportsPopover
            ? message && !suppressed
              ? 'fixed bottom-16 left-1/2 z-50 flex -translate-x-1/2 lg:bottom-6'
              : 'hidden'
            : ''
        }`}
      >
        <Check className="h-3.5 w-3.5 shrink-0 text-[#4cc38a]" strokeWidth={2} aria-hidden="true" />
        <span className="truncate font-medium">{message}</span>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label={dismissLabel}
          className="ml-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#a1a1a6] hover:bg-[#232325] hover:text-[#ededed] transition-colors duration-150 ease-unslop"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
