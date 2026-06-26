export default function Tulip({
  bloomed,
  size = 22,
}: {
  bloomed: boolean;
  size?: number;
}) {
  const h = Math.round(size * 1.4);
  return (
    <svg
      width={size}
      height={h}
      viewBox="0 0 24 36"
      aria-hidden="true"
      className="tulip-transition shrink-0"
    >
      <line
        x1="12"
        y1="21"
        x2="12"
        y2="33"
        stroke={bloomed ? "#C49A6C" : "#DDB88A"}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M12 28 Q8 26 6.5 29.5"
        stroke={bloomed ? "#C49A6C" : "#DDB88A"}
        strokeWidth="1"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M12 3 C7.5 3 4 7.5 5 14 C5.5 17 8.5 20.5 12 20.5 C15.5 20.5 18.5 17 19 14 C20 7.5 16.5 3 12 3Z"
        stroke={bloomed ? "#E84D6E" : "#FFAB91"}
        fill={bloomed ? "#FF6B8A" : "none"}
        strokeWidth="1.5"
      />
      <path
        d="M9.5 5.5 Q8.5 10.5 9.5 17.5 M14.5 5.5 Q15.5 10.5 14.5 17.5"
        stroke={bloomed ? "#E84D6E" : "#FFAB91"}
        strokeWidth="0.7"
        fill="none"
        opacity={bloomed ? 0.35 : 0.25}
      />
    </svg>
  );
}

export function TulipMini({ bloomed }: { bloomed: boolean }) {
  return (
    <svg width="12" height="16" viewBox="0 0 10 14" aria-hidden="true">
      <path
        d="M5 1 C3 1 1 3 1.5 6 C1.7 7.5 3 9 5 9 C7 9 8.3 7.5 8.5 6 C9 3 7 1 5 1Z"
        stroke={bloomed ? "#E84D6E" : "#FFAB91"}
        fill={bloomed ? "#FF6B8A" : "none"}
        strokeWidth="0.8"
      />
      <line
        x1="5"
        y1="9"
        x2="5"
        y2="13"
        stroke={bloomed ? "#C49A6C" : "#DDB88A"}
        strokeWidth="0.6"
      />
    </svg>
  );
}
