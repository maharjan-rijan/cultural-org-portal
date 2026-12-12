// Text label + coloured dot (never colour alone).
const tones = {
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-primary",
  neutral: "bg-muted",
};
const map = {
  approved: "success",
  active: "success",
  published: "success",
  pending: "warning",
  interview: "warning",
  review: "warning",
  draft: "neutral",
  ended: "neutral",
  rejected: "danger",
  suspended: "danger",
  expired: "danger",
};

export default function StatusBadge({ status }) {
  const tone = tones[map[status] ?? "neutral"];
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-line px-2.5 py-0.5 text-xs font-bold capitalize">
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${tone}`} />
      {status}
    </span>
  );
}
