import { io } from "socket.io-client";
import { getAuthToken } from "./api.js";

const defaultOrigin = `${window.location.protocol}//${window.location.hostname}:5000`;
const apiUrl = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const apiOrigin = apiUrl ? apiUrl.replace(/\/api$/, "") : defaultOrigin;
const SOCKET_URL = (import.meta.env.VITE_SOCKET_URL || apiOrigin).replace(/\/$/, "");

export const socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
  auth: (cb) => cb({ token: getAuthToken() }),
});
