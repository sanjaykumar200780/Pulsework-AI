import { useEffect, useMemo, useRef, useState } from "react";
import { socket } from "../lib/socket.js";
import { useAuth } from "./useAuth.js";
import { RealtimeContext } from "./realtimeContext.js";

export function RealtimeProvider({ children }) {
  const { user, logout } = useAuth();
  const [connected, setConnected] = useState(socket.connected);
  const loggingOutRef = useRef(false);
  const logoutRef = useRef(logout);

  useEffect(() => {
    logoutRef.current = logout;
  }, [logout]);

  useEffect(() => {
    function handleAuthFailure() {
      if (loggingOutRef.current) return;
      loggingOutRef.current = true;
      socket.disconnect();
      setConnected(false);
      Promise.resolve(logoutRef.current()).catch(() => {}).finally(() => {
        loggingOutRef.current = false;
      });
    }

    function onConnect() {
      setConnected(true);
    }

    function onDisconnect() {
      setConnected(false);
    }

    function onConnectError(error) {
      setConnected(false);
      if (error?.message === "Authentication required") {
        handleAuthFailure();
      }
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("auth:expired", handleAuthFailure);
    socket.on("connect_error", onConnectError);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("auth:expired", handleAuthFailure);
      socket.off("connect_error", onConnectError);
    };
  }, []);

  useEffect(() => {
    if (user) {
      loggingOutRef.current = false;
      socket.connect();
      return () => {
        socket.disconnect();
      };
    }
    socket.disconnect();
    setConnected(false);
    return undefined;
  }, [user]);

  const value = useMemo(() => ({ socket, connected }), [connected]);
  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}
