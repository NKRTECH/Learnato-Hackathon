import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import { postsService } from "../services/posts.service.js";
import {
  addReplySchema,
  createPostSchema,
  listPostsSchema,
  markAnsweredSchema
} from "../validators/posts.validator.js";
import { toPostDto, toReplyDto } from "../transformers/post.transformer.js";

const getAuthorId = (req: Request) => req.header("x-user-id") ?? "anonymous";

export const createPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = createPostSchema.parse(req.body);
    const post = await postsService.createPost({ ...payload, authorId: getAuthorId(req) });

    res.status(StatusCodes.CREATED).json(toPostDto(post));
  } catch (error) {
    next(error);
  }
};

export const listPosts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { sort, q } = listPostsSchema.parse(req.query);
    const posts = await postsService.listPosts({ sort, query: q });

    res.status(StatusCodes.OK).json({ items: posts.map(toPostDto) });
  } catch (error) {
    next(error);
  }
};

export const getPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const post = await postsService.getPostById(req.params.id);
    res.status(StatusCodes.OK).json(toPostDto(post));
  } catch (error) {
    next(error);
  }
};

export const addReply = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = addReplySchema.parse(req.body);
    const reply = await postsService.addReply({
      postId: req.params.id,
      authorId: getAuthorId(req),
      content: payload.content
    });

    res.status(StatusCodes.CREATED).json(toReplyDto(reply));
  } catch (error) {
    next(error);
  }
};

export const upvotePost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const post = await postsService.upvote(req.params.id);
    res.status(StatusCodes.OK).json(toPostDto(post));
  } catch (error) {
    next(error);
  }
};

export const markPostAnswered = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { answered } = markAnsweredSchema.parse(req.body);
    const post = await postsService.markAnswered(req.params.id, answered);

    res.status(StatusCodes.OK).json(toPostDto(post));
  } catch (error) {
    next(error);
  }
};
