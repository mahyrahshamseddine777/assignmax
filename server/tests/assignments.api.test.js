//integration test
import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../app.js";

const agent = request.agent(app);

describe("GET /api/getAssignment/:id", () => {
  //Login before testing to avoid issues with middleware
  beforeAll(async () => {
      const res = await agent.post("/api/login").send({
        username: "Username1",
        password: "Password123!",
      });
      expect(res.status).toBe(200);
      expect(res.headers["set-cookie"]).toBeDefined();
    });
  it("returns 200 and the assignment for an existing id", async () => {
    const res = await agent.get("/api/getAssignment/11");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: 11,
      title: expect.any(String),
    });
  });

  it("returns 404 for a missing id", async () => {
    const res = await agent.get("/api/getAssignment/999");

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({
      error: expect.any(String),
    });
  });

  it("returns 401 when the user is not logged in", async () => {
    const res = await request(app).get("/api/getAssignment/1");

    expect(res.status).toBe(401);
  });
});
