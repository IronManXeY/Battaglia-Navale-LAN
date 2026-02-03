export function Card({ className = "", ...props }) {
  return (
    <div
      className={`rounded-2xl bg-zinc-900/60 ring-1 ring-zinc-800 shadow-lg ${className}`}
      {...props}
    />
  );
}
