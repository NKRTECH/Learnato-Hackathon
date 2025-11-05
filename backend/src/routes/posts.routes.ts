import { Router } from "express";

import {
  addReply,
  createPost,
  getPost,
  listPosts,
  markPostAnswered,
  upvotePost
} from "../controllers/posts.controller.js";

const postsRouter = Router();

postsRouter.get("/", listPosts);
postsRouter.post("/", createPost);
postsRouter.get("/:id", getPost);
postsRouter.post("/:id/replies", addReply);
postsRouter.post("/:id/upvote", upvotePost);
postsRouter.post("/:id/mark-answered", markPostAnswered);

export { postsRouter };
