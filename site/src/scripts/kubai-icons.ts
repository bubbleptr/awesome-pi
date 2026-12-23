import { animate } from 'kubai-icons/runtime';
import { resolveKubaiIcon } from '../lib/kubai-registry';

const initialized = new WeakSet<Element>();

export function initializeKubaiIcons(document: Document, window: Window): void {
  if (typeof window.matchMedia !== 'function') return;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!finePointer.matches || reducedMotion.matches) return;

  for (const svg of document.querySelectorAll<SVGSVGElement>('svg[data-kubai-icon]')) {
    if (initialized.has(svg)) continue;
    const key = svg.dataset.kubaiIcon;
    if (!key) continue;
    const icon = resolveKubaiIcon(key);
    if (!icon) continue;

    initialized.add(svg);
    const ctl = animate(svg, icon);
    const host = svg.closest('[data-kubai-trigger]') ?? svg;

    host.addEventListener('pointerenter', (event: Event) => {
      const pointerType = (event as PointerEvent).pointerType;
      if (pointerType && pointerType !== 'mouse') return;
      if (reducedMotion.matches) return;
      ctl.hover(true);
    });

    host.addEventListener('pointerleave', (event: Event) => {
      const pointerType = (event as PointerEvent).pointerType;
      if (pointerType && pointerType !== 'mouse') return;
      ctl.hover(false);
    });
  }
}
