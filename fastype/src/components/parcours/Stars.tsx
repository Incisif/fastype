export const Star = ({ on }: { on: boolean }) => (
  <svg className={`star ${on ? "on" : ""}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.5l2.9 6.2 6.7.8-5 4.6 1.4 6.7-6-3.4-6 3.4 1.4-6.7-5-4.6 6.7-.8z" />
  </svg>
);

export const Stars = ({ count, className = "stars" }: { count: number; className?: string }) => (
  <span className={className}>
    {[1, 2, 3].map((n) => (
      <Star key={n} on={count >= n} />
    ))}
  </span>
);
