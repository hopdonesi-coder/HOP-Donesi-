import type { HTMLAttributes } from "react";

type BrandMarkProps = HTMLAttributes<HTMLDivElement> & {
  context?: string;
};

export function BrandMark({ context = "DONESI", className = "", ...props }: BrandMarkProps) {
  return (
    <div className={\`brand-mark \${className}\`.trim()} aria-label={\`HOP CLUB \${context}\`} {...props}>
      <span className="brand-mark__symbol" aria-hidden="true">H</span>
      <span className="brand-mark__copy">
        <span className="brand-mark__word">HOP CLUB</span>
        <span className="brand-mark__context">{context}</span>
      </span>
    </div>
  );
}
