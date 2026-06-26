import type { JourneyItem } from "./tracker";
import Tulip from "./tulip";

interface ItemCardProps {
  item: JourneyItem;
  number: number;
  photo?: string;
  animateBloom: boolean;
  locked: boolean;
  onClick: () => void;
}

function titleCase(s: string): string {
  return s.replace(/(^|\s|\()(\w)/g, (_m, prefix, letter) =>
    prefix + letter.toUpperCase(),
  );
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d
    .toLocaleDateString("en-US", { month: "short", day: "numeric" })
    .toLowerCase();
}

export default function ItemCard({
  item,
  number,
  photo,
  animateBloom,
  locked,
  onClick,
}: ItemCardProps) {
  const borderColor = item.done
    ? "border-sage/40 hover:border-sage"
    : locked
      ? "border-peach/30"
      : "border-violet/40 hover:border-sage";

  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-2xl border-2 p-6 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-sage focus:ring-offset-2 focus:ring-offset-paper ${borderColor} ${
        locked
          ? "bg-peach/10 opacity-60 cursor-default"
          : "bg-card hover:shadow-md cursor-pointer"
      }`}
    >
      <div className="flex items-start justify-between">
        <span
          className={`text-sm tracking-[0.15em] font-bold font-body ${
            item.done
              ? "text-sage-deep"
              : locked
                ? "text-ink-soft/40"
                : "text-sage"
          }`}
        >
          {String(number).padStart(2, "0")}
        </span>
        <div className={animateBloom ? "bloom-animate" : ""}>
          {locked ? (
            <svg
              width="22"
              height="22"
              viewBox="0 0 20 20"
              fill="none"
              className="text-ink-soft/30"
            >
              <rect
                x="4"
                y="9"
                width="12"
                height="9"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M7 9V6a3 3 0 0 1 6 0v3"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <Tulip bloomed={item.done} />
          )}
        </div>
      </div>
      <h3
        className={`mt-3 text-lg leading-snug font-display font-medium ${
          locked ? "text-ink/40" : "text-ink"
        }`}
      >
        {titleCase(item.title)}
      </h3>
      <p
        className={`mt-2 text-sm tracking-[0.08em] font-body font-bold ${
          item.done
            ? "text-sage"
            : locked
              ? "text-ink-soft/30"
              : "text-ink-soft"
        }`}
      >
        {item.done && item.completedDate
          ? `Bloomed · ${formatDate(item.completedDate)}`
          : locked
            ? "Locked"
            : "Not Yet"}
      </p>
      {photo && !locked && (
        <img
          src={photo}
          alt={`Photo from: ${item.title}`}
          className="mt-3 w-full h-24 object-cover rounded-xl"
        />
      )}
    </button>
  );
}
