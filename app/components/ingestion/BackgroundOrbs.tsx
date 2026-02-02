type BackgroundOrbsProps = {
  className?: string;
};

export default function BackgroundOrbs({ className }: BackgroundOrbsProps) {
  return (
    <div className={className}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[var(--accent-soft)] blur-3xl float-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-24 h-80 w-80 rounded-full bg-[#f8d9b6] blur-3xl float-slow"
      />
    </div>
  );
}
