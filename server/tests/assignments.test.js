import { test, expect } from "vitest";
import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { fileURLToPath } from "node:url";

// Separate database for automated testing
const env = {
  ...process.env,
  NODE_ENV: "test",
  DATABASE_URL: "file:./assignmax-integration-test.db",
  TURSO_DATABASE_URL: "",
  TURSO_AUTH_TOKEN: "",
  JWT_SECRET: randomUUID() + randomUUID(),
  PORT: "0"
};

const cli = fileURLToPath(
    new URL("../node_modules/prisma/build/index.js", import.meta.url)
);

const root = fileURLToPath(new URL("../", import.meta.url));

let child;

// Start the test server
async function start() {
  child = spawn(
      process.execPath,
      ["--import", "tsx", "index.js"],
      { cwd: root, env }
  );

  return await new Promise((resolve, reject) => {
    let output = "";

    const timer = setTimeout(() => {
      reject(new Error("Server startup timed out: " + output));
    }, 25000);

    const onData = data => {
      output += data.toString();

      const match = /Server running on port (\d+)\r?\n/.exec(output);

      if (match) {
        clearTimeout(timer);
        resolve("http://127.0.0.1:" + match[1]);
      }
    };

    child.stdout.on("data", data => {
      onData(data);
      console.log(data.toString());
    });

    child.stderr.on("data", data => {
      onData(data);
      console.error(data.toString());
    });

    child.once("error", err => {
      clearTimeout(timer);
      reject(err);
    });

    child.once("exit", code => {
      clearTimeout(timer);
      reject(new Error("Server exited " + code + ": " + output));
    });
  });
}

// Stop the test server
async function stop() {
  if (
      child &&
      child.exitCode === null &&
      child.signalCode === null
  ) {
    const exited = once(child, "exit");
    child.kill();
    await exited;
  }
}

// Send an HTTP request
async function request(base, method, path, body, cookie) {
  const headers = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (cookie) {
    headers.Cookie = cookie;
  }

  const res = await fetch(base + path, {
    method,
    headers,
    body: body === undefined
        ? undefined
        : JSON.stringify(body),
    signal: AbortSignal.timeout(15000)
  });

  const text = await res.text();

  const setCookie = res.headers.getSetCookie()
      .find(value => value.startsWith("token="));

  return {
    status: res.status,
    data: text ? JSON.parse(text) : null,
    cookie: setCookie ? setCookie.split(";")[0] : null
  };
}

// Integration test
test(
    "Authentication, CRUD, validation, ownership and persistence",
    async () => {

      // Apply database migrations
      const migrate = spawnSync(
          process.execPath,
          [
            cli,
            "migrate",
            "deploy",
            "--config",
            "prisma7.config.ts"
          ],
          {
            cwd: root,
            env,
            encoding: "utf8",
            timeout: 30000
          }
      );

      if (migrate.status !== 0) {
        throw new Error(migrate.stdout + "\n" + migrate.stderr);
      }

      // Create unique test users
      const suffix = randomUUID();

      const account = {
        username: "owner-" + suffix,
        email: suffix + "@example.com",
        password: "DemoPassword123!",
        theme: "Light"
      };

      const otherAccount = {
        username: "other-" + suffix,
        email: "other-" + suffix + "@example.com",
        password: "DemoPassword123!",
        theme: "Light"
      };

      try {
        let base = await start();

        // Test unauthorized access
        const unauthorized = await request(
            base,
            "GET",
            "/api/getAssignmentList"
        );

        expect(unauthorized.status).toBe(401);
        expect(unauthorized.data.error).toBeDefined();

        // Test invalid JWT
        const invalidToken = await request(
            base,
            "GET",
            "/api/getAssignmentList",
            undefined,
            "token=invalid-token"
        );

        expect(invalidToken.status).toBe(401);

        // Register first user
        const registered = await request(
            base,
            "POST",
            "/api/register",
            account
        );

        console.log(
            "Registration response:",
            registered.status,
            registered.data
        );

        expect(registered.status).toBe(201);
        expect(registered.data.success).toBeDefined();

        // Test incorrect password
        const wrongLogin = await request(
            base,
            "POST",
            "/api/login",
            {
              username: account.username,
              password: "wrong"
            }
        );

        expect(wrongLogin.status).toBe(401);

        // Test successful login
        const login = await request(
            base,
            "POST",
            "/api/login",
            account
        );

        expect(login.status).toBe(200);
        expect(login.cookie).toBeTruthy();

        const cookie = login.cookie;

        // Retrieve authenticated user information
        const profile = await request(
            base,
            "GET",
            "/api/getUserInfo",
            undefined,
            cookie
        );

        expect(profile.status).toBe(200);
        expect(profile.data.username).toBe(account.username);

        const userId = profile.data.id;

        // Register second user
        const second = await request(
            base,
            "POST",
            "/api/register",
            otherAccount
        );

        expect(second.status).toBe(201);
        expect(second.cookie).toBeTruthy();

        const otherCookie = second.cookie;

        console.log("PASS: Authentication and JWT verification");

        // Test invalid input
        const invalid = await request(
            base,
            "POST",
            "/api/addAssignment",
            {
              user_id: userId,
              title: ""
            },
            cookie
        );

        expect(invalid.status).toBe(400);
        expect(invalid.data.error).toBeDefined();

        // Create assignment
        const assignment = {
          user_id: userId,
          title: "Database lab",
          description: "Test assignment",
          course: "CSC3050",
          date: "2027-01-15"
        };

        const created = await request(
            base,
            "POST",
            "/api/addAssignment",
            assignment,
            cookie
        );

        console.log(
            "Create response:",
            created.status,
            created.data
        );

        expect(created.status).toBe(201);
        expect(created.data.success).toBeDefined();

        // Retrieve assignments
        const list = await request(
            base,
            "GET",
            "/api/getAssignmentList?user=" + userId,
            undefined,
            cookie
        );

        expect(list.status).toBe(200);
        expect(list.data).toHaveLength(1);

        expect(list.data[0]).toMatchObject({
          title: "Database lab",
          class: "CSC3050",
          dueDate: "2027-01-15"
        });

        const id = list.data[0].id;

        // Prevent another user from viewing the assignment
        const forbidden = await request(
            base,
            "GET",
            "/api/getAssignment/" + id,
            undefined,
            otherCookie
        );

        expect(forbidden.status).toBe(403);

        // Prevent another user from updating the assignment
        const forbiddenUpdate = await request(
            base,
            "PATCH",
            "/api/updateAssignment/" + id,
            {
              title: "Unauthorized change"
            },
            otherCookie
        );

        expect(forbiddenUpdate.status).toBe(403);

        // Prevent another user from deleting the assignment
        const forbiddenDelete = await request(
            base,
            "DELETE",
            "/api/deleteAssignment/" + id,
            undefined,
            otherCookie
        );

        expect(forbiddenDelete.status).toBe(403);

        // Prevent unauthenticated deletion
        const anonymousDelete = await request(
            base,
            "DELETE",
            "/api/deleteAssignment/" + id
        );

        expect(anonymousDelete.status).toBe(401);

        // Update assignment using Prisma enum values
        const updated = await request(
            base,
            "PATCH",
            "/api/updateAssignment/" + id,
            {
              ...assignment,
              status: "COMPLETED",
              visibility: "PRIVATE"
            },
            cookie
        );

        expect(updated.status).toBe(200);
        expect(updated.data.status).toBe("COMPLETED");

        console.log("PASS: CRUD, validation and ownership");

        // Restart the server
        await stop();
        base = await start();

        // Verify database persistence
        const persisted = await request(
            base,
            "GET",
            "/api/getAssignment/" + id,
            undefined,
            cookie
        );

        expect(persisted.status).toBe(200);
        expect(persisted.data.title).toBe("Database lab");
        expect(persisted.data.status).toBe("COMPLETED");

        console.log("PASS: Assignment persisted after server restart");

        // Delete assignment
        const deleted = await request(
            base,
            "DELETE",
            "/api/deleteAssignment/" + id,
            undefined,
            cookie
        );

        expect(deleted.status).toBe(200);
        expect(deleted.data.id).toBe(id);

        // Verify assignment no longer exists
        const missing = await request(
            base,
            "GET",
            "/api/getAssignment/" + id,
            undefined,
            cookie
        );

        expect(missing.status).toBe(404);

        console.log("PASS: Delete and missing assignment");

      } finally {
        await stop();
      }
    },
    120000
);