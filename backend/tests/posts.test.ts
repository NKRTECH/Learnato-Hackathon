import request from "supertest";

import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { postsRepository } from "../src/repositories/posts.repository.js";

describe("Posts API", () => {
  beforeEach(async () => {
    await postsRepository.clear();
  });

  afterAll(async () => {
    await postsRepository.clear();
    await prisma.$disconnect();
  });

  it("creates and lists posts", async () => {
    const createResponse = await request(app)
      .post("/api/posts")
      .set("x-user-id", "tester")
      .send({ title: "Test post", content: "Content" })
      .expect(201);

    expect(createResponse.body.title).toBe("Test post");

    const listResponse = await request(app).get("/api/posts").expect(200);

    expect(Array.isArray(listResponse.body.items)).toBe(true);
    expect(listResponse.body.items).toHaveLength(1);
  });
});
