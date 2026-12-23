import {
  badgeStyle,
  lineIconMarkup,
  uid,
  VARIANTS,
  type KubaiLineVariant,
  type KubaiVariant,
} from 'kubai-icons/runtime';
import {
  getKubaiIcon,
  type DuotoneIconName,
  type KubaiStyle,
  type KubaiTone,
  type LayeredIconName,
  type LineIconName,
} from './kubai-registry';

const LAYERED_VIEWBOX = '0 -3 31 31';
const PLACEHOLDER = /__K__/g;

function esc(value: string | number): string {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}

export type RenderKubaiOptions = (
  | { style?: 'layered'; name: LayeredIconName }
  | { style: 'duotone'; name: DuotoneIconName }
  | { style: 'line'; name: LineIconName }
) & {
  size?: number;
  tone?: KubaiTone;
  color?: string;
  variant?: KubaiVariant | KubaiLineVariant;
  strokeWidth?: number;
  badgeColor?: string;
  title?: string;
  className?: string;
  animated?: boolean;
};

/** Renders rest-pose Kubai SVG markup for SSR with unique per-instance IDs. */
export function renderKubaiSvg(options: RenderKubaiOptions): string {
  const style: KubaiStyle = options.style ?? 'layered';
  const {
    name,
    size = 24,
    tone,
    color,
    variant,
    strokeWidth,
    badgeColor,
    title,
    className,
    animated = true,
  } = options;

  const ic = getKubaiIcon(style, name);
  const id = uid();
  const isLine = ic.style === 'line';
  const isDuo = ic.style === 'duotone';

  const variantStyle =
    !isDuo && !isLine && (variant === 'color' || variant === 'soft')
      ? VARIANTS[variant]
      : {};
  const inlineStyle: Record<string, string> = {
    ...variantStyle,
    ...(color ? { color } : {}),
    ...badgeStyle(ic, badgeColor),
  };

  const classes = [
    'kubai-icon',
    isDuo && 'kubai-duotone',
    isLine && 'kubai-line',
    `kubai-icon-${ic.name}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const attrs: Record<string, string | number | undefined> = {
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: ic.viewBox || LAYERED_VIEWBOX,
    width: size,
    height: size,
    fill: 'none',
    overflow: 'visible',
    class: classes,
    ...(animated ? { 'data-kubai-icon': `${style}:${name}` } : {}),
    ...(tone ? { 'data-tone': tone } : {}),
    ...(title ? { role: 'img' } : { 'aria-hidden': 'true', focusable: 'false' }),
    ...(Object.keys(inlineStyle).length > 0
      ? { style: Object.entries(inlineStyle).map(([k, v]) => `${k}:${v}`).join(';') }
      : {}),
  };

  const head = Object.entries(attrs)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => ` ${key}="${esc(value!)}"`)
    .join('');

  const body = isLine
    ? lineIconMarkup(ic, { strokeWidth, variant })
    : ic.markup;

  return `<svg${head}>${title ? `<title>${esc(title)}</title>` : ''}${body.replace(PLACEHOLDER, id)}</svg>`;
}
