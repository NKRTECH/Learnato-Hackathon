import { http } from "./http";
export const forumApi = {
    async listPosts(params = {}) {
        const response = await http.get("/posts", { params });
        return response.data.items;
    },
    async getPost(postId) {
        const response = await http.get(`/posts/${postId}`);
        return response.data;
    },
    async createPost(payload) {
        const response = await http.post("/posts", payload);
        return response.data;
    },
    async addReply(postId, payload) {
        const response = await http.post(`/posts/${postId}/replies`, payload);
        return response.data;
    },
    async upvote(postId) {
        const response = await http.post(`/posts/${postId}/upvote`);
        return response.data;
    },
    async markAnswered(postId, answered) {
        const response = await http.post(`/posts/${postId}/mark-answered`, { answered });
        return response.data;
    }
};
