import { Card } from "../ui/Card";
import { Button } from "../ui/Button";

export default function StatusBar({ room, meId, onLeave }) {
  const me = room.me;
  const opp = room.opponent;

  const isMyTurn = room.turn === meId;
  const playing = room.status === "playing";
  const finished = room.status === "ended";

  const label = finished
    ? (room.winner === meId ? "Hai vinto! 🎉" : "Hai perso 😵")
    : playing
    ? (isMyTurn ? "Tocca a te" : "Turno avversario")
    : room.status === "placing"
    ? "Piazzamento navi"
    : "In attesa";

  return (
    <Card className="p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      <div>
        <div className="text-sm text-zinc-400">Stanza</div>
        <div className="font-bold">
          <span className="text-indigo-400">{room.id}</span>{" "}
          <span className="text-zinc-400 text-sm">• {label}</span>
        </div>
        <div className="text-xs text-zinc-500 mt-1">
          Tu: {me?.name} ({me?.ready ? "pronto" : "non pronto"}) •
          Avversario: {opp?.name || "—"} ({opp?.ready ? "pronto" : "—"})
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="ghost" onClick={onLeave}>Esci</Button>
      </div>
    </Card>
  );
}
