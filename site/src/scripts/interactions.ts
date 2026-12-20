import { track } from './analytics';
import { text } from '../lib/i18n';

export function initializeInteractions(document: Document, window: Window): void {
  const root = document.querySelector<HTMLElement>('[data-interactions]');
  if (!root) return;
  const locale = root.dataset.locale === 'zh' ? 'zh' : 'en';
  const surface = root.dataset.surface ?? 'home';
  const t = text[locale];
  const status = root.querySelector<HTMLElement>('#copy-status');
  let statusTimeout: number | undefined;

  function announceCopy(message: string): void {
    if (!status) return;
    window.clearTimeout(statusTimeout);
    status.textContent = message;
    statusTimeout = window.setTimeout(() => { status.textContent = ''; }, 4000);
  }

  // Search replaces a page of cards at a time. One listener also handles newly inserted cards.
  root.addEventListener('click', async event => {
    const target = event.target as Element;
    const button = target.closest<HTMLButtonElement>('[data-copy]');
    if (button) {
      const label = button.querySelector<HTMLElement>('[data-copy-label]');
      const iconUse = button.querySelector<SVGUseElement>('svg use');
      const iconHref = iconUse?.getAttribute('href');
      const originalIconHref = iconHref === '#icon-copy' || iconHref === '#icon-check' ? '#icon-copy' : iconHref;
      const originalLabel = label?.textContent ?? t.copy;
      button.disabled = true;
      try {
        await window.navigator.clipboard.writeText(button.dataset.copy!);
      } catch {
        announceCopy(t.copyError);
        return;
      } finally {
        button.disabled = false;
      }
      if (label) label.textContent = t.copied;
      if (iconUse && originalIconHref === '#icon-copy') iconUse.setAttribute('href', '#icon-check');
      announceCopy(button.dataset.package ? t.copiedStatus : (locale === 'zh' ? '已复制。' : 'Copied.'));
      button.dataset.copied = 'true';
      window.setTimeout(() => {
        if (label) label.textContent = originalLabel;
        if (iconUse && originalIconHref) iconUse.setAttribute('href', originalIconHref);
        delete button.dataset.copied;
      }, 1800);
      if (button.dataset.package) {
        track(window, 'command_copied', { package: button.dataset.package, locale, surface });
      }
      return;
    }

    const link = target.closest<HTMLAnchorElement>('[data-repo-link][data-package]');
    const destination = link?.dataset.destination;
    if (link && (destination === 'github' || destination === 'npm')) {
      track(window, 'repo_clicked', { package: link.dataset.package!, locale, surface, destination });
    }
  });

  for (const link of root.querySelectorAll<HTMLAnchorElement>('a[data-guide][data-placement]')) {
    const trackGuide = () => {
      track(window, 'guide_clicked', { guide: link.dataset.guide!, locale, placement: link.dataset.placement! });
    };
    link.addEventListener('click', trackGuide);
    link.addEventListener('auxclick', event => {
      if (event.button === 1) trackGuide();
    });
  }
}
