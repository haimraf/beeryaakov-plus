import type { ReactNode } from "react";

type TextHighlightTone = "teal" | "gold";

type TextHighlightProps = {
  children: ReactNode;
  className?: string;
  tone?: TextHighlightTone;
};

const toneClasses: Record<TextHighlightTone, string> = {
  teal:
    "bg-[linear-gradient(180deg,transparent_62%,rgba(45,212,191,0.24)_62%,rgba(79,111,232,0.26)_100%)]",
  gold:
    "bg-[linear-gradient(180deg,transparent_62%,rgba(251,191,36,0.22)_62%,rgba(45,212,191,0.16)_100%)]",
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
