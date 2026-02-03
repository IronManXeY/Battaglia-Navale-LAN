export default function Grid({
  title,
  gridSize = 8,
  onCellClick,
  onCellHover,
  onMouseLeave,
  cellClass,
  headerRight,
  legend
}) {

  return (
    <div className="rounded-2xl bg-zinc-950/40 ring-1 ring-zinc-800 p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="font-semibold">{title}</div>
          {legend && <div className="text-xs text-zinc-500 mt-1">{legend}</div>}
        </div>
        {headerRight}
      </div>

      <div
        className="mt-4 grid gap-1"
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: gridSize * gridSize }).map((_, idx) => {
          const r = Math.floor(idx / gridSize);
          const c = idx % gridSize;
          return (
            <button
              key={idx}
              onClick={() => onCellClick?.(r, c)}
              onMouseEnter={() => onCellHover?.(r, c)}
              onMouseLeave={() => onMouseLeave?.()}
              className={
                "aspect-square rounded-lg ring-1 ring-zinc-800 transition " +
                "hover:brightness-110 active:scale-[0.99] " +
                (cellClass ? cellClass(r, c) : "bg-zinc-900")
              }
            />


          );
        })}
      </div>
    </div>
  );
}
