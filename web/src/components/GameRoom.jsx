import { useEffect, useState } from "react";
import { socket } from "../api/socket";
import StatusBar from "./StatusBar";
import ShipPlacer from "./ShipPlacer";
import Grid from "./Grid";

export default function GameRoom({ room, onLeave }) {
  const meId = socket.id;
  const [lastShot, setLastShot] = useState(null);

  useEffect(() => {
    const onRes = (payload) => setLastShot(payload);
    socket.on("shot:result", onRes);
    return () => socket.off("shot:result", onRes);
  }, []);

  const me = room.me;

  const myBoardClass = (r, c) => {
    const hasShip = me?.board?.[r]?.[c] === 1;
    const incoming = me?.incomingShots?.[r]?.[c] ?? 0; // 0 ignoto, 1 acqua, 2 colpito

    // Priorità: colpo ricevuto
    if (incoming === 2) {
      // colpito (mostra rosso anche se è nave)
      return "bg-rose-500/80 ring-rose-300";
    }

    if (incoming === 1) {
      // acqua ricevuta (il nemico ha sparato qui e ha mancato)
      // la tua nave non può esserci, ma per sicurezza mostriamo acqua
      return "bg-zinc-700 ring-zinc-500";
    }

    // Nessun colpo ricevuto: mostra solo la tua flotta
    return hasShip ? "bg-indigo-500/70" : "bg-zinc-900";
  };


  const shotsClass = (r, c) => {
    const v = me?.shots?.[r]?.[c] || 0;
    if (v === 2) return "bg-rose-500/70"; // hit
    if (v === 1) return "bg-zinc-700"; // miss
    return "bg-zinc-900 hover:bg-zinc-800";
  };

  const canShoot = room.status === "playing" && room.turn === meId;

  return (
    <div className="grid gap-4">
      <StatusBar room={room} meId={meId} onLeave={onLeave} />

      {room.status === "placing" && (
        <ShipPlacer room={room} meId={meId} />
      )}

      {room.status === "playing" && (
        <div className="grid gap-4 md:grid-cols-2">
          <Grid
            title="La tua flotta"
            legend="Qui vedi le tue navi."
            cellClass={myBoardClass}
          />
          <Grid
            title="Radar (spara qui)"
            legend={canShoot ? "Clicca una casella per sparare. Colpito = ritiri." : "Aspetta il tuo turno."}
            onCellClick={(r, c) => {
              if (!canShoot) return;
              socket.emit("shot:fire", { roomId: room.id, r, c });
            }}
            cellClass={shotsClass}
            headerRight={
              <div className="text-xs text-zinc-400">
                {canShoot ? <span className="text-emerald-400">Tira adesso</span> : "—"}
              </div>
            }
          />
        </div>
      )}

      {room.status === "finished" && (
        <div className="rounded-2xl bg-zinc-950/40 ring-1 ring-zinc-800 p-5">
          <div className="text-lg font-bold">
            {room.winner === meId ? "Hai vinto! 🎉" : "Hai perso 😵"}
          </div>
          <div className="text-sm text-zinc-400 mt-2">
            Puoi uscire e creare una nuova partita dalla lobby.
          </div>
        </div>
      )}

      {lastShot && (
        <div className="text-xs text-zinc-500">
          Ultimo colpo: {lastShot.by === meId ? "tu" : "avversario"} → ({lastShot.r},{lastShot.c}) •{" "}
          {lastShot.isHit ? "COLPITO" : "ACQUA"}
          {lastShot.sunkShip ? ` • affondata nave da ${lastShot.sunkShip}` : ""}
        </div>
      )}
    </div>
  );
}
