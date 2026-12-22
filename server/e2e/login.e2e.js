import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";

test("User can log in and access the assignment dashboard", async ({
                                                                       page,
                                                                       request
                                                                   }) => {

    const suffix = randomUUID();

    const account = {
        username: "student-" + suffix,
        email: suffix + "@example.com",
        password: "DemoPassword123!",
        theme: "Light"
    };

    // Arrange: Create a test user
    const registered = await request.post("/api/register", {
        data: account
    });

    expect(registered.status()).toBe(201);

    // Open the actual login page
    await page.goto("/login");

    await page.getByPlaceholder("Username").fill(account.username);
    await page.getByPlaceholder("Password").fill("wrongpassword");

    await page.getByRole("button", {
        name: "Login",
        exact: true
    }).click();

    // Verify unsuccessful login
    await expect(
        page.getByText("Invalid username or password")
    ).toBeVisible();

    // Log in with correct credentials
    await page.getByPlaceholder("Password").fill(account.password);

    await page.getByRole("button", {
        name: "Login",
        exact: true
    }).click();

    // Verify dashboard access
    await expect(page).toHaveURL(/\/dashboard\/?$/);

    // Verify the browser session is authenticated
    const profile = await page.request.get("/api/getUserInfo");

    expect(profile.status()).toBe(200);

    const user = await profile.json();

    expect(user.username).toBe(account.username);

    // Navigate to the protected assignment creation page
    await page.goto("/dashboard/add");

    await expect(page).toHaveURL(/\/dashboard\/add\/?$/);
});