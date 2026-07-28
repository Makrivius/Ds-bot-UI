import { useEffect, useRef, useState } from 'react';
import '../css/Marquee.css';
import { cx } from '../utils/utils';

export default function Marquee({ text }: { text: string }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const [shouldScroll, setShouldScroll] = useState(false);

  useEffect(() => {
    const checkOverflow = () => {
      if (!outerRef.current || !innerRef.current) return;
      const overflowing =
        innerRef.current.scrollWidth > outerRef.current.clientWidth;

      setShouldScroll(false);
      requestAnimationFrame(() => {
        setShouldScroll(overflowing);
      });
    };

    checkOverflow();

    const observer = new ResizeObserver(checkOverflow);
    if (outerRef.current) observer.observe(outerRef.current);

    return () => observer.disconnect();
  }, [text]);

  return (
    <div ref={outerRef} className="marquee-outer">
      <span
        ref={innerRef}
        className={cx('marquee-inner', shouldScroll && 'scrolling')}
      >
        {text}
        {shouldScroll && <span className="mx-8">{text}</span>}
      </span>
    </div>
  );
}
