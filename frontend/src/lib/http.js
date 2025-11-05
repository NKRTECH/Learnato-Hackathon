import axios from "axios";
export const http = axios.create({
    baseURL: "/api",
    headers: {
        "x-user-id": "demo-user"
    }
});
