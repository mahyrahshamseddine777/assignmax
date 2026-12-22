//unit test

import { describe, it, expect, vi, beforeEach } from "vitest";
import { addFolder } from "../controllers/folderController.js";
import { prisma } from "../db.js";

vi.mock("../db.js", () => ({
  prisma: {
    folders: {
      create: vi.fn(),
    },
  },
}));

describe("addFolder", () => {
  let req;
  let res;

  beforeEach(() => {
    vi.clearAllMocks();

    req = {
      body: {},
    };

    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
  });

  it("creates a folder with title that is valid", async () => {
    req.body = {
      user_id: 1,
      title: "Test folder",
      description: "folder description",
    };

    prisma.folders.create.mockResolvedValue(req.body);
    await addFolder(req, res);

    expect(prisma.folders.create).toHaveBeenCalledWith({
      data: {
        user_id: 1,
        title: "Test folder",
        description: "folder description",
      },
    });

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      success: "Folder has been added",
    });
  });

  it("missing title", async () => {
    req.body = {
      user_id: 1,
      description: "Title field is empty",
    };

    await addFolder(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Title doesn't meet requirements",
    });

    expect(prisma.folders.create).not.toHaveBeenCalled();
  });

  it("handles titles that are too short", async () => {
    req.body = {
      user_id: 1,
      title: "Test",
    };

    await addFolder(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Title doesn't meet requirements",
    });

    expect(prisma.folders.create).not.toHaveBeenCalled();
  });

  it("returns 500 when the database fails", async () => {
    req.body = {
      user_id: 1,
      title: "Test folder",
      description: "folder description",
    };

    prisma.folders.create.mockRejectedValue(
      new Error("Database error")
    );

    await addFolder(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Database error",
    });
  });
});
