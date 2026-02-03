import { useState } from "react";
import { socket } from "../api/socket";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";

export default function Lobby({ lobby, onToast }) {
  const [name, setName] = useState("");

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card className="p-5 md:col-span-1">
        <h2 className="text-lg font-bold">Il tuo nome</h2>
        <p className="text-sm text-zinc-400 mt-1">
          Scegli un nickname e crea/entra in una stanza.
        </p>

        <div className="mt-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Es. Marco"
            className="w-full rounded-xl bg-zinc-950/70 ring-1 ring-zinc-800 px-3 py-2 text-sm outline-none focus:ring-indigo-500"
          />
        </div>

        <div className="mt-4 flex gap-2">
          <Button
            onClick={() => {
              if (!name.trim()) return onToast("Inserisci un nome");
              socket.emit("room:create", { name });
            }}
          >
            Crea partita
          </Button>
          <Button variant="ghost" onClick={() => socket.emit("lobby:join")}>
            Aggiorna
          </Button>
        </div>

        <div className="mt-6 text-xs text-zinc-500">
          Tip: gli altri in LAN aprono <span className="text-zinc-300">http://TUO_IP:8080</span>
        </div>
      </Card>

      <Card className="p-5 md:col-span-2">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Partite disponibili</h2>
          <span className="text-xs text-zinc-500">{lobby.length} stanze</span>
        </div>

        <div className="mt-4 grid gap-3">
          {lobby.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl bg-zinc-950/50 ring-1 ring-zinc-800 p-4 flex items-center justify-between"
            >
              <div>
                <div className="font-semibold">
                  Stanza <span className="text-indigo-400">{r.id}</span>
                </div>
                <div className="text-xs text-zinc-400 mt-1">
                  Host: {r.hostName} • Stato:{" "}
                  <span className="text-zinc-200">{r.status}</span> • Giocatori: {r.count}/2
                </div>
                <div className="text-xs text-zinc-500 mt-1">
                  {r.players?.join(" vs ") || "—"}
                </div>
              </div>
              <Button
                variant={r.count < 2 ? "primary" : "ghost"}
                disabled={r.count >= 2}
                onClick={() => {
                  if (!name.trim()) return onToast("Inserisci un nome");
                  socket.emit("room:join", { roomId: r.id, name });
                }}
              >
                {r.count < 2 ? "Entra" : "Piena"}
              </Button>
            </div>
          ))}

          {lobby.length === 0 && (
            <div className="text-sm text-zinc-400">
              Nessuna partita visibile. Crea la prima!
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
