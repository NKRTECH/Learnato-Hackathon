import type { Server as HttpServer } from "http";

import type { DisconnectReason, Socket } from "socket.io";
import { Server } from "socket.io";

import { env } from "../config/env.js";
import { logger } from "../lib/logger.js";

export const SOCKET_EVENTS = {
  POST_NEW: "post:new",
  POST_UPDATED: "post:updated",
  REPLY_NEW: "reply:new"
} as const;

type SocketEvents = (typeof SOCKET_EVENTS)[keyof typeof SOCKET_EVENTS];

let io: Server | undefined;

export const applyRealtime = (server: HttpServer) => {
  io = new Server(server, {
    cors: {
      origin: env.FRONTEND_ORIGIN ?? "*",
      credentials: true
    }
  });

  const forumNamespace = io.of("/forum");

  forumNamespace.on("connection", (socket: Socket) => {
    logger.info({ socketId: socket.id }, "Client connected to forum namespace");

    socket.on("join-post", (postId: string) => {
      socket.join(postId);
      logger.debug({ socketId: socket.id, postId }, "Joined post room");
    });

    socket.on("leave-post", (postId: string) => {
      socket.leave(postId);
      logger.debug({ socketId: socket.id, postId }, "Left post room");
    });

    socket.on("disconnect", (reason: DisconnectReason) => {
      logger.info({ socketId: socket.id, reason }, "Client disconnected");
    });
  });
};

export const emitForumEvent = (event: SocketEvents, payload: unknown, roomId?: string) => {
  if (!io) {
    logger.warn({ event }, "Attempted to emit before socket initialisation");
    return;
  }

  const namespace = io.of("/forum");

  if (roomId) {
    namespace.to(roomId).emit(event, payload);
    return;
  }

  namespace.emit(event, payload);
};
