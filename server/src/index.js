import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import { createRoom, addPlayer, removePlayer, placeShip, shoot, roomStateFor, removeShip, confirmReady } from "./game.js";
import { nanoid } from "nanoid";

const app = express();
app.use(cors());
app.get("/health", (_req, res) => res.json({ ok: true }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

const rooms = new Map(); // roomId -> room

function lobbyList() {
  const list = [];
  for (const room of rooms.values()) {
    if (room.status === "waiting" || room.status === "placing") {
      list.push({
        id: room.id,
        status: room.status,
        hostName: room.hostName,
        players: room.players.map(p => p.name),
        count: room.players.length,
        createdAt: room.createdAt
      });
    }
  }
  // newest first
  list.sort((a, b) => b.createdAt - a.createdAt);
  return list;
}

function broadcastLobby() {
  io.to("lobby").emit("lobby:list", lobbyList());
}

io.on("connection", (socket) => {
  socket.data.userId = nanoid(10);

  socket.on("lobby:join", () => {
    socket.join("lobby");
    socket.emit("lobby:list", lobbyList());
  });

  socket.on("room:create", ({ name }) => {
    const room = createRoom((name || "Host").slice(0, 18));
    rooms.set(room.id, room);
    addPlayer(room, socket.id, name);
    socket.join(room.id);
    socket.emit("room:state", roomStateFor(room, socket.id));
    broadcastLobby();
  });

  socket.on("room:join", ({ roomId, name }) => {
    const room = rooms.get(roomId);
    if (!room) return socket.emit("error:msg", "Room not found");
    try {
      addPlayer(room, socket.id, name);
      socket.join(room.id);
      // notify both
      for (const p of room.players) {
        io.to(p.id).emit("room:state", roomStateFor(room, p.id));
      }
      broadcastLobby();
    } catch (e) {
      socket.emit("error:msg", e.message || "Cannot join");
    }
  });

  socket.on("room:leave", ({ roomId }) => {
    const room = rooms.get(roomId);
    if (!room) return;
    socket.leave(roomId);
    removePlayer(room, socket.id);
    if (room.players.length === 0) rooms.delete(roomId);
    else {
      for (const p of room.players) {
        io.to(p.id).emit("room:state", roomStateFor(room, p.id));
      }
    }
    broadcastLobby();
  });

  socket.on("ship:place", ({ roomId, r, c, len, dir }) => {
    const room = rooms.get(roomId);
    if (!room) return socket.emit("error:msg", "Room not found");
    try {
      placeShip(room, socket.id, r, c, len, dir);
      for (const p of room.players) {
        io.to(p.id).emit("room:state", roomStateFor(room, p.id));
      }
      broadcastLobby();
    } catch (e) {
      socket.emit("error:msg", e.message || "Place failed");
    }
  });

  socket.on("shot:fire", ({ roomId, r, c }) => {
    const room = rooms.get(roomId);
    if (!room) return socket.emit("error:msg", "Room not found");
    try {
      const result = shoot(room, socket.id, r, c);
      for (const p of room.players) {
        io.to(p.id).emit("room:state", roomStateFor(room, p.id));
      }
      io.to(room.id).emit("shot:result", { by: socket.id, r, c, ...result });
      if (room.status === "finished") broadcastLobby();
    } catch (e) {
      socket.emit("error:msg", e.message || "Shot failed");
    }
  });

  socket.on("disconnect", () => {
    // remove from any room
    for (const [roomId, room] of rooms.entries()) {
      const wasIn = room.players.some(p => p.id === socket.id);
      if (!wasIn) continue;
      removePlayer(room, socket.id);
      socket.leave(roomId);
      if (room.players.length === 0) rooms.delete(roomId);
      else {
        for (const p of room.players) {
          io.to(p.id).emit("room:state", roomStateFor(room, p.id));
        }
      }
    }
    broadcastLobby();
  });

  socket.on("ship:remove", ({ roomId, r, c }) => {
    const room = rooms.get(roomId);
    if (!room) return;

    try {
      removeShip(room, socket.id, r, c);
      for (const p of room.players) {
        io.to(p.id).emit("room:state", roomStateFor(room, p.id));
      }
    } catch (e) {
      socket.emit("error:msg", e.message);
    }
  });

 socket.on("player:ready", ({ roomId }) => {
  console.log("PLAYER READY EVENT", socket.id, roomId);

  try {
    const room = rooms.get(roomId);
    if (!room) {
      console.log("ROOM NOT FOUND");
      return;
    }

    confirmReady(room, socket.id);

    for (const p of room.players) {
      io.to(p.id).emit("room:update", roomStateFor(room, p.id));
    }
  } catch (e) {
    console.error("READY ERROR:", e.message);
    socket.emit("error:msg", e.message);
  }
});


  // fallback: se il client manda "ready"
  socket.on("ready", ({ roomId }) => {
    socket.emit("error:msg", "Evento 'ready' deprecato: usa player:ready");
    // oppure chiama direttamente player:ready:
    try {
      const room = rooms.get(roomId);
      if (!room) return;
      confirmReady(room, socket.id);
      for (const p of room.players) {
        io.to(p.id).emit("room:state", roomStateFor(room, p.id));
      }
    } catch (e) {
      socket.emit("error:msg", e?.message || "Azione non valida");
    }
  });
  function getRoomById(rooms, roomId) {
  // roomId può arrivare come 1 o "1"
  const key = String(roomId);

  // Map
  if (typeof rooms.get === "function") {
    return rooms.get(key) || rooms.get(roomId) || null;
  }

  // plain object
  return rooms[key] || rooms[roomId] || null;
}

function broadcastRoom(io, roomId, room) {
  // manda lo stato personalizzato a ciascun player
  for (const p of room.players) {
    io.to(p.id).emit("room:update", roomStateFor(room, p.id));
  }
}

// ✅ ready handler “vero”
function handleReady(io, rooms, socket, payload) {
  const roomId = payload?.roomId;
  console.log("PLAYER READY EVENT", socket.id, roomId);

  try {
    const room = getRoomById(rooms, roomId);
    if (!room) {
      console.log("ROOM NOT FOUND", roomId);
      socket.emit("error:msg", "Stanza non trovata");
      return;
    }

    confirmReady(room, socket.id);

    // 🔥 fondamentale: broadcast a tutti i player (non solo alla room)
    broadcastRoom(io, roomId, room);
  } catch (e) {
    console.error("READY ERROR:", e?.message);
    socket.emit("error:msg", e?.message || "Errore conferma");
  }
}

// ascolta entrambi i nomi evento
socket.on("player:ready", (payload) => handleReady(io, rooms, socket, payload));
socket.on("ready", (payload) => handleReady(io, rooms, socket, payload));

});

server.listen(3000, "0.0.0.0", () => {
  console.log("Server listening on 0.0.0.0:3000");
});
