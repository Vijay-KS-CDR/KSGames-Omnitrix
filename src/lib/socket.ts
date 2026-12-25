import { io, type Socket } from 'socket.io-client';

const rawServerUrl = import.meta.env.VITE_SERVER_URL?.trim();
const serverUrl = rawServerUrl ? rawServerUrl.replace(/\/+$/, '') : undefined;

const socketOptions = {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  timeout: 20000,
  transports: ['polling', 'websocket'],
};

export const socket: Socket = serverUrl
  ? io(serverUrl, socketOptions)
  : io(socketOptions);
