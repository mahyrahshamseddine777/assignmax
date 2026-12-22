import { defineConfig } from "@playwright/test";
import { randomUUID } from "node:crypto";

export default defineConfig({
    testDir: "./e2e",
    testMatch: "**/*.e2e.js",
    timeout: 60000,

    use: {
        baseURL: "http://127.0.0.1:3105",
        browserName: "chromium",
        headless: true
    },

    webServer: {
        command: "npm run e2e:serve",
        url: "http://127.0.0.1:3105/login",
        reuseExistingServer: false,
        timeout: 120000,

        env: {
            NODE_ENV: "test",
            DATABASE_URL: "file:./assignmax-e2e-test.db",
            TURSO_DATABASE_URL: "",
            TURSO_AUTH_TOKEN: "",
            JWT_SECRET: randomUUID() + randomUUID(),
            PORT: "3105"
        }
    }
});