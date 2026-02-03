import { useEffect, useMemo, useState } from "react";
import { socket } from "./api/socket";
import { Toast } from "./ui/Toast";
import Lobby from "./components/Lobby";
import GameRoom from "./components/GameRoom";

export default function App() {
  const [toast, setToast] = useState("");
  const [lobby, setLobby] = useState([]);
  const [room, setRoom] = useState(null);

  useEffect(() => {
    socket.on("connect", () => {
      socket.emit("lobby:join");
    });
    socket.on("lobby:list", setLobby);
    socket.on("room:state", setRoom);
    socket.on("error:msg", (m) => {
      if (typeof m === "string" && m.length > 0) {
        setToast(m);
      } else if (m?.message) {
        setToast(m.message);
      } else {
        setToast("Azione non valida");
      }
    });

    socket.on("connect_error", () => setToast("Errore di connessione al server"));


    return () => {
      socket.off("lobby:list");
      socket.off("room:state");
      socket.off("error:msg");
    };
  }, []);

  const connected = useMemo(() => socket.connected, [socket.connected]);

  return (
    <div className="min-h-screen">
      <header className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold tracking-tight">
              Battaglia Navale <span className="text-indigo-400">LAN</span>
            </h1>
            <p className="text-xs md:text-sm text-zinc-400">
              Host dal tuo PC. Gli altri entrano col tuo IP.
            </p>
          </div>
          <div className="text-xs text-zinc-400">
            Stato:{" "}
            <span className={connected ? "text-emerald-400" : "text-rose-400"}>
              {connected ? "connesso" : "disconnesso"}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-10">
        {!room ? (
          <Lobby lobby={lobby} onToast={setToast} />
        ) : (
          <GameRoom room={room} onLeave={() => {
            socket.emit("room:leave", { roomId: room.id });
            setRoom(null);
          }} />
        )}
      </main>

      <Toast message={toast} onClose={() => setToast("")} />
    </div>
  );
}
