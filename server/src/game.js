// server/src/game.js

/* =================================================
   CONFIG
================================================= */

const GRID = 8;

// 2 navi da 2, 1 da 3, 1 da 4, 1 da 5
export const SHIPS = [2, 2, 3, 4, 5];

/* =================================================
   UTILS
================================================= */

export function emptyGrid(val = 0) {
  return Array.from({ length: GRID }, () =>
    Array.from({ length: GRID }, () => val)
  );
}

export function getOpponent(room, socketId) {
  return room.players.find(p => p.id !== socketId) || null;
}

export function currentPlayer(room) {
  return room.players[room.turnIndex];
}

/* =================================================
   ROOM MANAGEMENT
================================================= */

export function createRoom(id) {
  return {
    id,
    status: "placing",
    players: [],
    turnIndex: 0,
    winner: null
  };
}

export function addPlayer(room, socketId, name) {
  if (room.players.length >= 2) {
    throw new Error("Room full");
  }

  room.players.push({
    id: socketId,
    name,
    board: emptyGrid(0),
    shots: emptyGrid(0),
    shipsPlaced: [],
    remainingCells: SHIPS.reduce((a, b) => a + b, 0),
    ready: false
  });
}

export function removePlayer(room, socketId) {
  const idx = room.players.findIndex(p => p.id === socketId);
  if (idx !== -1) {
    room.players.splice(idx, 1);
  }

  room.status = "placing";
  room.turnIndex = 0;
  room.winner = null;

  for (const p of room.players) {
    p.ready = false;
  }
}


/* =================================================
   ROOM STATE
================================================= */

export function roomStateFor(room, socketId) {
  const me = room.players.find(p => p.id === socketId) || null;
  const opp = getOpponent(room, socketId);

  return {
    id: room.id,
    status: room.status,
    players: room.players.map(p => ({
      id: p.id,
      name: p.name,
      ready: p.ready,
      shipsPlacedCount: p.shipsPlaced.length
    })),
    me: me
      ? {
          id: me.id,
          name: me.name,
          ready: me.ready,
          shipsPlaced: me.shipsPlaced.map(s => ({
            len: s.len,
            cells: s.cells
          })),
          board: me.board,
          shots: me.shots,
          remainingCells: me.remainingCells
        }
      : null,
    opponent: opp
      ? {
          id: opp.id,
          name: opp.name,
          ready: opp.ready,
          shipsPlacedCount: opp.shipsPlaced.length,
          shots: opp.shots
        }
      : null,
    turn: room.status === "playing" ? currentPlayer(room)?.id : null,
    winner: room.winner || null
  };
}

/* =================================================
   SHIP PLACEMENT
================================================= */

export function placeShip(room, socketId, r, c, len, dir) {
  const p = room.players.find(x => x.id === socketId);
  if (!p) throw new Error("Player not found");

  const max = SHIPS.filter(x => x === len).length;
  const placed = p.shipsPlaced.filter(s => s.len === len).length;

  if (placed >= max) {
    throw new Error("All ships of this type already placed");
  }

  const cells = [];

  for (let i = 0; i < len; i++) {
    const rr = dir === "V" ? r + i : r;
    const cc = dir === "H" ? c + i : c;

    if (rr < 0 || rr >= GRID || cc < 0 || cc >= GRID)
      throw new Error("Out of bounds");

    if (p.board[rr][cc] === 1)
      throw new Error("Cell already occupied");

    const neighbors = [
      [rr - 1, cc],
      [rr + 1, cc],
      [rr, cc - 1],
      [rr, cc + 1]
    ];

    for (const [nr, nc] of neighbors) {
      if (
        nr >= 0 && nr < GRID &&
        nc >= 0 && nc < GRID &&
        p.board[nr][nc] === 1
      ) {
        throw new Error("Ships cannot touch side-by-side");
      }
    }

    cells.push([rr, cc]);
  }

  for (const [rr, cc] of cells) {
    p.board[rr][cc] = 1;
  }

  p.shipsPlaced.push({ len, cells });
}

export function removeShip(room, socketId, r, c) {
  const p = room.players.find(x => x.id === socketId);
  if (!p) throw new Error("Player not found");

  const idx = p.shipsPlaced.findIndex(s =>
    s.cells.some(([rr, cc]) => rr === r && cc === c)
  );

  if (idx === -1) return;

  const ship = p.shipsPlaced[idx];

  for (const [rr, cc] of ship.cells) {
    p.board[rr][cc] = 0;
  }

  p.shipsPlaced.splice(idx, 1);
}

/* =================================================
   READY
================================================= */

export function confirmReady(room, socketId) {
  const player = room.players.find(p => p.id === socketId);
  if (!player) throw new Error("Player not found");

  // se vuoi, puoi anche bloccare se non ha piazzato tutte:
  if (player.shipsPlaced.length !== SHIPS.length) {
    throw new Error("Not all ships placed");
  }

  player.ready = true;

  const allReady =
    room.players.length === 2 &&
    room.players.every(p => p.ready);

  if (!allReady) return;

  room.status = "playing";
  room.turnIndex = 0;

  console.log("GAME STARTED", room.id);
}

/* =================================================
   SHOOTING
================================================= */

export function shoot(room, socketId, r, c) {
  const shooter = room.players.find(p => p.id === socketId);
  if (!shooter) throw new Error("Player not found");

  if (room.status !== "playing")
    throw new Error("Game not started");

  if (currentPlayer(room).id !== socketId)
    throw new Error("Not your turn");

  const target = getOpponent(room, socketId);
  if (!target) throw new Error("No opponent");

  if (shooter.shots[r][c] !== 0)
    throw new Error("Already targeted");

  if (target.board[r][c] === 1) {
    shooter.shots[r][c] = 2; // HIT
    target.remainingCells--;

    if (target.remainingCells === 0) {
      room.status = "ended";
      room.winner = shooter.id;
    }
  } else {
    shooter.shots[r][c] = 1; // MISS
    room.turnIndex = (room.turnIndex + 1) % room.players.length;
  }
}
