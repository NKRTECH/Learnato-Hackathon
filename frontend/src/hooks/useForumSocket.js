import { useEffect } from "react";
import { io } from "socket.io-client";
let socket;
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
export const useForumSocket = (event, handler, roomId) => {
    useEffect(() => {
        const client = getSocket();
        if (roomId) {
            client.emit("join-post", roomId);
        }
        client.on(event, handler);
        return () => {
            client.off(event, handler);
            if (roomId) {
                client.emit("leave-post", roomId);
            }
        };
    }, [event, handler, roomId]);
};
