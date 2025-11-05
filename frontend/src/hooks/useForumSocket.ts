import { useEffect } from "react";
import { io, type Socket } from "socket.io-client";

let socket: Socket | undefined;

const getSocket = () => {
  if (!socket) {
    socket = io(`${window.location.origin}/forum`, {
      path: "/socket.io",
      transports: ["websocket", "polling"],
      withCredentials: true
    });
  }
  return socket;
};

export const useForumSocket = <TEvent extends string>(
  event: TEvent,
  handler: (...args: any[]) => void,
  roomId?: string
) => {
  useEffect(() => {
    const client = getSocket();

    if (roomId) {
      client.emit("join-post", roomId);
    }

    client.on(event as any, handler as (...args: any[]) => void);

    return () => {
      client.off(event as any, handler as (...args: any[]) => void);
      if (roomId) {
        client.emit("leave-post", roomId);
      }
    };
  }, [event, handler, roomId]);
};
