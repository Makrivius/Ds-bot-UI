import { useEffect, useRef, useState } from 'react';
import '../css/Marquee.css';

export default function Marquee({ text }: { text: string }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const [shouldScroll, setShouldScroll] = useState(false);

  useEffect(() => {
    if (!outerRef.current || !innerRef.current) return;
    setShouldScroll(
      innerRef.current.scrollWidth > outerRef.current.clientWidth,
    );
  }, [text]);

  return (
    <div ref={outerRef} className="marquee-outer min-w-0 flex-1">
      <span ref={innerRef} className={shouldScroll ? 'marquee-inner' : ''}>
        {text}
        {shouldScroll && <span className="mx-8">{text}</span>}
      </span>
    </div>
  );
}
