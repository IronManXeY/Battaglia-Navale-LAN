import { io } from "socket.io-client";

function getServerUrl() {
  // Usa lo stesso host del browser: http://TUO_IP:8080 -> server http://TUO_IP:3000
  const { protocol, hostname } = window.location;
  return `${protocol}//${hostname}:3000`;
}

export const socket = io(getServerUrl(), {
  transports: ["websocket"],
  autoConnect: true
});
