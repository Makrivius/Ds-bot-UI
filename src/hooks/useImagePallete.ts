import { useEffect, useState, type RefObject } from 'react';

interface Palette {
  primary: string;
  secondary: string;
  textOnPrimary: string;
}

const fallback = (): Palette => ({
  primary: '#000000',
  secondary: '#333333',
  textOnPrimary: '#ffffff',
});

function relativeLuminance(r: number, g: number, b: number): number {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(lA: number, lB: number): number {
  const [lighten, darker] = lA > lB ? [lA, lB] : [lB, lA];
  return (lighten + 0.05) / (darker + 0.05);
}

function ensureAccessibleFill(
  r: number,
  g: number,
  b: number,
  targetRatio = 7,
): [number, number, number] {
  let [cr, cg, cb] = [r, g, b];
  for (let step = 0; step <= 20; step++) {
    const lum = relativeLuminance(cr, cg, cb);
    const white = contrastRatio(lum, 1);
    const black = contrastRatio(lum, 0);
    if (Math.max(white, black) >= targetRatio) return [cr, cg, cb];

    const t = step / 20;
    const target = white >= black ? 0 : 255;
    cr = r + (target - r) * t;
    cg = g + (target - g) * t;
    cb = b + (target - b) * t;
  }
  return [cr, cg, cb];
}

function getContrastColor(r: number, g: number, b: number): string {
  const lum = relativeLuminance(r, g, b);
  return contrastRatio(lum, 1) >= contrastRatio(lum, 0) ? '#ffffff' : '#000000';
}

function toRgbString(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.round(Math.max(0, Math.min(255, v)));
  return `rgb(${clamp(r)},${clamp(g)},${clamp(b)})`;
}

function extractPalette(img: HTMLImageElement): Palette {
  const canvas = document.createElement('canvas');
  canvas.width = 40;
  canvas.height = 40;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return fallback();
  ctx.drawImage(img, 0, 0, 40, 40);
  const { data } = ctx.getImageData(0, 0, 40, 40);

  const counts = new Map<
    string,
    { count: number; r: number; g: number; b: number }
  >();

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    const r = data[i],
      g = data[i + 1],
      b = data[i + 2];
    const key = `${r >> 5},${g >> 5},${b >> 5}`;

    const existing = counts.get(key);
    if (existing) {
      existing.count++;
    } else {
      counts.set(key, { count: 1, r, g, b });
    }
  }

  const sorted = [...counts.values()]
    .filter(({ r, g, b }) => {
      const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
      return brightness > 40 && brightness < 200;
    })
    .sort((a, b) => b.count - a.count);

  if (sorted.length === 0) return fallback();

  const primaryColor = sorted[0];
  const secondaryColor =
    sorted.find((item) => {
      const colorDistance =
        Math.abs(item.r - primaryColor.r) +
        Math.abs(item.g - primaryColor.g) +
        Math.abs(item.b - primaryColor.b);
      return colorDistance > 100;
    }) ||
    sorted[1] ||
    primaryColor;

  const [pr, pg, pb] = ensureAccessibleFill(
    primaryColor.r,
    primaryColor.g,
    primaryColor.b,
  );

  const textOnPrimary = getContrastColor(pr, pg, pb);
  return {
    primary: toRgbString(pr, pg, pb),
    secondary: toRgbString(
      secondaryColor.r,
      secondaryColor.g,
      secondaryColor.b,
    ),
    textOnPrimary,
  };
}

export function useImagePalette(
  imgRef: RefObject<HTMLImageElement | null>,
): Palette {
  const [palette, setPalette] = useState<Palette>(fallback());

  const src = imgRef.current?.src ?? null;

  useEffect(() => {
    const img = imgRef.current;
    if (!src || !img) {
      setPalette(fallback());
      return;
    }

    const run = () => {
      try {
        setPalette(extractPalette(img));
      } catch {
        setPalette(fallback());
      }
    };
    const onError = () => setPalette(fallback());

    if (img.complete && img.naturalWidth > 0) {
      run();
    } else {
      img.addEventListener('load', run);
      img.addEventListener('error', onError);
      return () => {
        img.removeEventListener('load', run);
        img.removeEventListener('error', onError);
      };
    }
  }, [imgRef, src]);

  return palette;
}
