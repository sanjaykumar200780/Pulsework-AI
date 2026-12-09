import { Server } from "socket.io";
import { createOriginValidator } from "../config/corsConfig.js";
import { getConfig } from "../config/envConfig.js";
import { securityLog } from "./securityLog.js";
import { AuthenticationError, verifyAccessToken } from "./verifyAccessToken.js";

export const noRealtime = {
  io: null,
  emitToUser() {},
  emitToAdmins() {},
  disconnectUser() {},
  close() {},
};

const userRoom = (userId) => `user:${String(userId)}`;

export function createRealtime(httpServer, { models, corsOrigins = getConfig().corsOrigins, logger } = {}) {
  const io = new Server(httpServer, {
    cors: {
      origin: createOriginValidator(corsOrigins, () => logger),
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (typeof token !== "string" || !token) {
      securityLog("auth.token.rejected", {
        reason: "missing",
        ip: socket.handshake.address,
      }, logger);
      return next(new Error("Authentication required"));
    }
    try {
      const auth = await verifyAccessToken(token, { models });
      socket.data.user = auth.user;
      socket.data.tokenHash = auth.tokenHash;
      socket.data.expiresAt = auth.expiresAt;
      return next();
    } catch (error) {
      if (error instanceof AuthenticationError) {
        securityLog("auth.token.rejected", {
          reason: error.reason || "invalid",
          ip: socket.handshake.address,
        }, logger);
      }
      return next(new Error("Authentication required"));
    }
  });

  io.on("connection", (socket) => {
    const { user, expiresAt } = socket.data;
    socket.join(userRoom(user._id));
    if (user.role === "admin") {
      socket.join("admins");
    }

    socket.onAny(() => {});

    const delayMs = Math.max(0, expiresAt.getTime() - Date.now());
    const expiryTimer = setTimeout(() => {
      socket.emit("auth:expired");
      socket.disconnect(true);
    }, delayMs);
    expiryTimer.unref?.();

    socket.on("disconnect", () => {
      clearTimeout(expiryTimer);
    });
  });

  return {
    io,
    emitToUser(userId, event, payload) {
      if (!userId) return;
      io.to(userRoom(userId)).emit(event, payload);
    },
    emitToAdmins(event, payload) {
      io.to("admins").emit(event, payload);
    },
    disconnectUser(userId, _reason, tokenHash) {
      if (!userId) return;
      const targetUserId = String(userId);
      for (const socket of io.sockets.sockets.values()) {
        if (String(socket.data?.user?._id) !== targetUserId) continue;
        if (tokenHash && socket.data?.tokenHash !== tokenHash) continue;
        socket.disconnect(true);
      }
    },
    close() {
      return new Promise((resolve) => {
        io.close(() => resolve());
      });
    },
  };
}
