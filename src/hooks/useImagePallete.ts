import { useEffect, useState } from 'react';

interface Palette {
  primary: string;
  secondary: string;
  muted: string;
}

const toRgb = ([r, g, b]: number[]) => `rgb(${r},${g},${b})`;
