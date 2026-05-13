import type { ReactNode } from "react";

type TextHighlightTone = "teal" | "gold";

type TextHighlightProps = {
  children: ReactNode;
  className?: string;
  tone?: TextHighlightTone;
};

const toneClasses: Record<TextHighlightTone, string> = {
  teal:
    "bg-[linear-gradient(180deg,transparent_79%,rgba(45,212,191,0.13)_79%,rgba(79,111,232,0.14)_100%)]",
  gold:
    "bg-[linear-gradient(180deg,transparent_80%,rgba(251,191,36,0.13)_80%,rgba(45,212,191,0.08)_100%)]",
};

export default function TextHighlight({
  children,
  className = "",
  tone = "teal",
}: TextHighlightProps) {
  return (
    <span
      className={[
        "box-decoration-clone px-0.5 font-semibold text-inherit",
        "[-webkit-box-decoration-break:clone]",
        toneClasses[tone],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </span>
  );
}
