import { useEffect, useMemo, useState } from "react";
import { socket } from "../api/socket";
import Grid from "./Grid";
import { Button } from "../ui/Button";

const GRID = 8;

// 2 navi da 2, 1 da 3, 1 da 4, 1 da 5
const SHIP_COUNTS = { 2: 2, 3: 1, 4: 1, 5: 1 };
const SHIP_TYPES = Object.keys(SHIP_COUNTS).map(Number).sort((a, b) => a - b);

export default function ShipPlacer({ room }) {
  const me = room.me;

  const [dir, setDir] = useState("H");
  const [selectedLen, setSelectedLen] = useState(2);
  const [hover, setHover] = useState(null);

  /* -----------------------------
     ROTAZIONE CON R
  ----------------------------- */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key?.toLowerCase() === "r") {
        setDir((d) => (d === "H" ? "V" : "H"));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* -----------------------------
     COUNTS
  ----------------------------- */
  const placedCounts = useMemo(() => {
    const map = {};
    for (const s of me.shipsPlaced) {
      map[s.len] = (map[s.len] || 0) + 1;
    }
    return map;
  }, [me]);

  const totalShipsToPlace = useMemo(
    () => Object.values(SHIP_COUNTS).reduce((a, b) => a + b, 0),
    []
  );

  function isShipAvailable(len) {
    return (placedCounts[len] || 0) < SHIP_COUNTS[len];
  }

  function inBounds(r, c) {
    return r >= 0 && r < GRID && c >= 0 && c < GRID;
  }

  function buildCells(r, c, len) {
    return Array.from({ length: len }, (_, i) => [
      dir === "V" ? r + i : r,
      dir === "H" ? c + i : c
    ]);
  }

  function isPreviewValid(cells) {
    for (const [r, c] of cells) {
      if (!inBounds(r, c)) return false;
      if (me.board[r][c] === 1) return false;

      const neighbors = [
        [r - 1, c],
        [r + 1, c],
        [r, c - 1],
        [r, c + 1]
      ];
      for (const [nr, nc] of neighbors) {
        if (inBounds(nr, nc) && me.board[nr][nc] === 1) return false;
      }
    }
    return true;
  }

  /* -----------------------------
     PREVIEW
  ----------------------------- */
  const previewCells = useMemo(() => {
    if (!hover) return [];
    if (!isShipAvailable(selectedLen)) return [];
    return buildCells(hover.r, hover.c, selectedLen);
  }, [hover, selectedLen, dir, placedCounts]);

  const previewValid = previewCells.length > 0 && isPreviewValid(previewCells);

  const previewSet = useMemo(
    () => new Set(previewCells.map(([r, c]) => `${r},${c}`)),
    [previewCells]
  );

  function cellClass(r, c) {
    const key = `${r},${c}`;
    if (previewSet.has(key)) {
      return previewValid
        ? "bg-emerald-500/40 ring-emerald-400"
        : "bg-rose-500/40 ring-rose-400";
    }
    return me.board[r][c] === 1
      ? "bg-indigo-500/70"
      : "bg-zinc-900 hover:bg-zinc-800";
  }

  function autoSelectNext() {
    const next = SHIP_TYPES.find((len) => isShipAvailable(len));
    if (next != null) setSelectedLen(next);
  }

  function getPlacementCells(r, c) {
    return buildCells(r, c, selectedLen);
  }

  function handleClick(r, c) {
    if (me.board[r][c] === 1) {
      socket.emit("ship:remove", { roomId: room.id, r, c });
      setTimeout(autoSelectNext, 0);
      return;
    }

    if (!isShipAvailable(selectedLen)) {
      autoSelectNext();
      return;
    }

    const cells = getPlacementCells(r, c);
    if (!isPreviewValid(cells)) return;

    socket.emit("ship:place", {
      roomId: room.id,
      r,
      c,
      len: selectedLen,
      dir
    });

    setTimeout(autoSelectNext, 0);
  }

  const placedTotal = me.shipsPlaced.length;
  const remainingTotal = totalShipsToPlace - placedTotal;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Grid
        title="La tua flotta"
        legend="Le navi non possono toccarsi lato-lato (diagonale ok). Premi R per ruotare."
        onCellClick={handleClick}
        cellClass={cellClass}
        headerRight={
          <div className="flex gap-2">
            <Button
              variant={dir === "H" ? "primary" : "ghost"}
              onClick={() => setDir("H")}
            >
              Orizz
            </Button>
            <Button
              variant={dir === "V" ? "primary" : "ghost"}
              onClick={() => setDir("V")}
            >
              Vert
            </Button>
          </div>
        }
        onCellHover={(r, c) => setHover({ r, c })}
        onMouseLeave={() => setHover(null)}
      />

      <div className="rounded-2xl bg-zinc-950/40 ring-1 ring-zinc-800 p-4">
        <h3 className="font-semibold">Navi</h3>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {SHIP_TYPES.map((len) => {
            const placed = placedCounts[len] || 0;
            const max = SHIP_COUNTS[len];
            const disabled = placed >= max;
            const selected = selectedLen === len;

            return (
              <button
                key={len}
                disabled={disabled}
                onClick={() => setSelectedLen(len)}
                className={[
                  "rounded-xl p-3 ring-1 transition text-left",
                  disabled
                    ? "bg-zinc-900/30 ring-zinc-800 opacity-50"
                    : selected
                    ? "bg-indigo-500/20 ring-indigo-400"
                    : "bg-zinc-900/40 ring-zinc-800 hover:ring-zinc-600"
                ].join(" ")}
              >
                <div className="flex justify-between">
                  <span>Nave {len}</span>
                  <span className="text-xs text-zinc-400">
                    {placed}/{max}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl bg-zinc-900/40 ring-1 ring-zinc-800 p-3 text-sm">
          Stato:{" "}
          <span className={me.ready ? "text-emerald-400" : "text-zinc-200"}>
            {me.ready ? "Pronto" : `Mancano ${remainingTotal} navi`}
          </span>
        </div>

        {!me.ready && remainingTotal === 0 && (
          <Button
            className="mt-3 w-full"
            variant="primary"
            onClick={() => {
              // compatibilità: alcuni server ascoltano "ready", altri "player:ready"
              socket.emit("player:ready", { roomId: room.id });
              socket.emit("ready", { roomId: room.id });
            }}
          >
            Conferma disposizione
          </Button>
        )}
      </div>
    </div>
  );
}
