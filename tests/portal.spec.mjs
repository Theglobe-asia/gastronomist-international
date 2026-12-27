import { test, expect } from "@playwright/test"
test.beforeEach(async ({ page }) => {
  await page.route("**/*", (r) =>
    r.request().url().startsWith("http://127.0.0.1:3415/")
      ? r.continue()
      : r.abort(),
  )
})
async function login(page, who = "chef") {
  await page.goto(who === "owner" ? "/access" : "/portal")
  if (who !== "owner") await page.getByText(/Already activated/).click()
  await page.locator("input[type=email]").fill(who + "@example.test")
  await page.getByText("Send code").click()
  await page.locator("input[name=code]").fill("123456")
  await page.getByRole("button", { name: /Continue/ }).click()
  if (who === "owner") {
    await page.getByText("Authenticator code").waitFor()
    await page.locator("input[name=code]").fill("654321")
    await page.getByRole("button", { name: /Continue/ }).click()
  }
}
test("public archive, anonymous access and bilingual welcome", async ({
  page,
  request,
}) => {
  for (const url of [
    "/",
    "/blog",
    "/about",
    "/chefs",
    "/editorial-magazine",
    "/press",
    "/shop",
    "/membership-fee",
    "/manifest.webmanifest",
    "/portal/offline.html",
    "/sw.js",
  ])
    expect((await request.get(url)).status()).toBe(200)
  await page.goto("/admin")
  await expect(page).toHaveURL(/access/)
  await page.goto("/portal/recipe")
  await expect(page).toHaveURL(/\/portal$/)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole("button", { name: "RU", exact: true }).click()
  await expect(page.locator("h1")).toContainText("Вы состоите")
  await page.reload()
  await expect(page.locator("h1")).toContainText("Вы состоите")
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390)
  await page.getByRole("button", { name: "EN", exact: true }).click()
  await page.mouse.move(2, 2)
  await expect(page.locator("h1")).toContainText("Are you")
  if (process.env.GI_SHOTS) await page.screenshot({ path: "../mobile.png" })
  await page.getByText("No, become a member").click()
  await page.locator("input[name=name]").fill("New applicant")
  await page.locator("input[name=email]").fill("new@example.test")
  await page.locator("input[name=countryCode]").fill("+1")
  await page.locator("input[name=phoneNumber]").fill("5551234")
  await page.locator("input[name=currentPosition]").fill("Chef")
  await page.getByText("Submit application").click()
  await expect(
    page.getByRole("status").filter({ hasText: "request has been received" }),
  ).toBeVisible()
})
test("member workflow, media, privacy and navigation", async ({ page }) => {
  await login(page)
  await expect(page.getByText("Local Chef")).toBeVisible()
  if (process.env.GI_SHOTS) await page.screenshot({ path: "../desk.png" })
  await page.goto("/portal/recipe")
  await page.getByText("New recipe").click()
  await page.getByLabel("Title *").fill("Fennel and lemon")
  await page
    .locator("input[type=file]")
    .setInputFiles("public/portal/icon-192.png")
  await expect(page.locator(".gc-media img")).toBeVisible()
  await page.getByText("Save private draft").click()
  await expect(page.getByText("Fennel and lemon")).toBeVisible()
  await page.goto("/portal/inbox")
  await page.getByText("New conversation").click()
  await page.locator("[name=subject]").fill("Certificate help")
  await page.locator("[name=body]").fill("Please confirm")
  await page.getByRole("button", { name: "Send", exact: true }).click()
  await expect(page.getByText("Certificate help")).toBeVisible()
  for (const section of [
    "profile",
    "library",
    "news",
    "channel",
    "alerts",
    "certificate",
    "prefs",
    "help",
    "directory",
  ]) {
    await page.goto("/portal/" + section)
    await expect(page.locator("main fieldset").first()).toBeVisible()
  }
  await page.goto("/admin")
  await expect(page.getByText(/Access unavailable/)).toBeVisible()
})
test("admin MFA and all sections", async ({ page }) => {
  await login(page, "owner")
  await expect(page.getByText("Membership & operations")).toBeVisible()
  for (const section of [
    "applications",
    "payments",
    "claims",
    "members",
    "certificates",
    "moderation",
    "inbox",
    "composer",
    "news",
    "library",
    "channel",
    "roles",
    "settings",
    "audit",
  ]) {
    await page.goto("/admin/" + section)
    await expect(page.locator("main fieldset").first()).toBeVisible()
  }
  await page.setViewportSize({ width: 375, height: 820 })
  await page.getByRole("button", { name: "RU", exact: true }).click()
  await expect(page.locator("h1")).toContainText("Журнал действий")
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375)
})
test("legacy claim awaits human approval", async ({ page }) => {
  await login(page, "legacy")
  await page.getByLabel("Certificate number").fill("DEMO-2")
  await page.getByText("Request activation").click()
  await expect(page.getByText(/If the certificate/)).toBeVisible()
  await page.goto("/portal/home")
  await expect(page).toHaveURL(/\/portal$/)
})
test("manual evidence precedes issuance, notifications and audit", async ({
  page,
  request,
  baseURL,
}) => {
  const apply = await request.post("/api/contact", {
    headers: { origin: baseURL },
    data: {
      name: "Review Candidate",
      email: "review@example.test",
      countryCode: "+1",
      phoneNumber: "555",
      currentPosition: "Chef",
    },
  })
  expect(apply.ok()).toBeTruthy()
  await login(page, "owner")
  await expect(page.getByText("Membership & operations")).toBeVisible()
  await page.goto("/admin/payments")
  const candidate = page
    .locator("details")
    .filter({ hasText: "Review Candidate" })
  await candidate.locator("summary").click()
  await candidate.getByText("Confirm payment").click()
  const modal = page.getByRole("dialog")
  await modal.locator("[name=evidence]").fill("Synthetic receipt")
  await modal.locator("[name=reason]").fill("Checked")
  await modal.getByRole("button", { name: /Confirm ·/ }).click()
  await expect(modal).toHaveCount(0)
  await page.goto("/admin/applications")
  await candidate.locator("summary").click()
  await candidate.getByText("Approve & issue").click()
  await modal.locator("[name=serial]").fill("GI-TEST-2026")
  await modal.locator("[name=type]").fill("Professional member")
  await modal.locator("[name=reason]").fill("Approved")
  await modal.getByRole("button", { name: /Confirm ·/ }).click()
  await expect(modal).toHaveCount(0)
  await page.goto("/admin/certificates")
  await expect(page.locator("summary").filter({ hasText: "GI-TEST-2026" })).toBeVisible()
  await page.goto("/admin/composer")
  await page.locator("input[name=title]").fill("Welcome")
  await page.locator("textarea[name=body]").fill("Test bulletin")
  await page.getByText("Preview").click()
  await modal.getByText("Confirm publication").click()
  await expect(modal).toHaveCount(0)
  await page.goto("/admin/audit")
  await expect(page.getByText(/Approve & issue/).first()).toBeVisible()
})
test("service worker serves only a safe offline portal fallback", async ({
  page,
  context,
}) => {
  await page.goto("/portal")
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  expect(
    await page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
  ).toBe(true)
  await context.setOffline(true)
  await page.goto("/portal/home")
  await expect(
    page.getByText("Reconnect to open your private workspace."),
  ).toBeVisible()
  const keys = await page.evaluate(async () => {
    const c = await caches.open("gi-shell-2")
    return (await c.keys()).map((x) => new URL(x.url).pathname)
  })
  expect(keys.sort()).toEqual([
    "/portal/icon-192.png",
    "/portal/icon-512.png",
    "/portal/offline.html",
  ])
})
