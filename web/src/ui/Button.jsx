export function Button({ className = "", variant = "primary", ...props }) {
  const base =
    "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed";
  const styles =
    variant === "primary"
      ? "bg-indigo-500 hover:bg-indigo-400 text-white shadow"
      : variant === "ghost"
      ? "bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
      : "bg-emerald-500 hover:bg-emerald-400 text-white";
  return <button className={`${base} ${styles} ${className}`} {...props} />;
}
