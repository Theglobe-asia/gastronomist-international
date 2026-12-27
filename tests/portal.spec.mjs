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
  await page.waitForLoadState("networkidle")
  if (who === "owner") {
    await page.locator("input[type=email]").fill("gastronomist.intl@gmail.com")
    await page.getByText("Send code").click()
  } else {
    await page
      .locator("[name=serial]")
      .fill(who === "chef" ? "DEMO-1" : "DEMO-2")
    await page.getByRole("button", { name: /Continue/ }).click()
    if (who === "legacy") {
      await page.locator("input[type=email]").fill("legacy@example.test")
      await page.getByText("Send code").click()
    }
  }
  await page.locator("input[name=code]").fill("123456")
  await page.getByRole("button", { name: /Continue/ }).click()
  if (who === "owner") {
    await page.getByText("Authenticator code").waitFor()
    await page.waitForLoadState("networkidle")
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
  await page.waitForLoadState("networkidle")
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole("button", { name: "RU", exact: true }).click()
  await expect(page.locator("h1")).toContainText("Кабинет участника")
  await page.reload()
  await expect(page.locator("h1")).toContainText("Кабинет участника")
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390)
  await page.getByRole("button", { name: "EN", exact: true }).click()
  await page.mouse.move(2, 2)
  await expect(page.locator("h1")).toContainText("Member Portal")
  if (process.env.GI_SHOTS) await page.screenshot({ path: "../mobile.png" })
  await page.getByText("Become a member").click()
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
  await expect(page).toHaveURL(/access/)
  await expect(page.locator("input[type=email]")).toBeVisible()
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
  await page.waitForLoadState("networkidle")
  await page.setViewportSize({ width: 375, height: 820 })
  await page.getByRole("button", { name: "RU", exact: true }).click()
  await expect(page.locator("h1")).toContainText("Журнал действий")
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375)
})
test("first use registers an email automatically, resume persists and sign-out revokes access", async ({
  page,
  context,
  browser,
}) => {
  await login(page, "legacy")
  await expect(page.locator(".gc-hero h2")).toHaveText(
    "Welcome, Existing Chef!",
  )
  const original = await context.cookies()
  const refresh = original.find((c) => c.name === "gi_refresh")
  expect(refresh.httpOnly).toBe(true)
  expect(refresh.expires).toBeGreaterThan(Date.now() / 1000 + 86400)
  const reopened = await browser.newContext({
    storageState: { cookies: [refresh], origins: [] },
  })
  try {
    const fresh = await reopened.newPage()
    await fresh.goto("http://127.0.0.1:3415/portal")
    await expect(fresh.locator(".gc-hero")).toContainText("Existing Chef")
    expect(
      (await reopened.cookies()).find((c) => c.name === "gi_refresh").value,
    ).not.toBe(refresh.value)
    await fresh.getByRole("button", { name: "Sign out" }).click()
    await expect(fresh.locator("[name=serial]")).toBeVisible()
    expect(
      (await reopened.cookies()).some((c) => c.name === "gi_refresh"),
    ).toBe(false)
  } finally {
    await reopened.close()
  }
  await page.goto("/portal/home")
  await expect(page.locator("[name=serial]")).toBeVisible()
  await login(page, "return")
  await expect(page.locator(".gc-hero")).toContainText("Existing Chef")
})
test("renewed admin keeps MFA, member and admin remain separate", async ({
  page,
  context,
}) => {
  await login(page, "owner")
  await expect(page.locator(".gc-hero")).toContainText(
    "Membership & operations",
  )
  await context.clearCookies({ name: "gi_staff_access" })
  await page.goto("/admin/claims")
  await expect(page.getByText(/Members activate automatically/)).toBeVisible()
  await expect(page.getByText("Confirm identity")).toHaveCount(0)
  await login(page)
  await expect(page.locator(".gc-hero")).toContainText("Local Chef")
  await context.clearCookies({ name: "gi_access" })
  await page.reload()
  await expect(page.locator(".gc-hero")).toContainText("Local Chef")
  await page.getByRole("button", { name: "Sign out" }).click()
  await expect(page.locator("[name=serial]")).toBeVisible()
  await page.goto("/admin")
  await expect(page.locator(".gc-hero")).toContainText(
    "Membership & operations",
  )
  await page.getByRole("button", { name: "Sign out" }).click()
  await expect(page.locator("input[type=email]")).toBeVisible()
  await page.goto("/admin/home")
  await expect(page).toHaveURL(/access/)
})
test("invalid number and wrong OTP grant no session, internal lookup is inaccessible", async ({
  request,
  baseURL,
}) => {
  const send = (op, p) =>
    request.post("/api/club", { headers: { origin: baseURL }, data: { op, p } })
  expect((await send("otp", { serial: "MISSING-4" })).ok()).toBe(false)
  expect((await send("member.address", { serial: "DEMO-1" })).status()).toBe(
    403,
  )
  const otp = await send("otp", {
    serial: "DEMO-1",
    email: "legacy@example.test",
  })
  expect(await otp.json()).toEqual({ sent: true })
  expect((await send("login", { serial: "DEMO-1", code: "000000" })).ok()).toBe(
    false,
  )
  expect((await send("dashboard", {})).status()).toBe(403)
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
  await expect(
    page.locator("summary").filter({ hasText: "GI-TEST-2026" }),
  ).toBeVisible()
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

test("both sign-in pages fit small screens, and application status cannot sign a member in", async ({
  page,
  request,
  baseURL,
}) => {
  for (const path of ["/access", "/portal"]) {
    await page.goto(path)
    await page.waitForLoadState("networkidle")
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 850 })
      for (const lang of ["RU", "EN"]) {
        await page.getByRole("button", { name: lang, exact: true }).click()
        await expect(page.locator("html")).toHaveAttribute(
          "lang",
          lang.toLowerCase(),
        )
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width)
        if (
          process.env.GI_SHOTS &&
          (width === 1440 || width === 320) &&
          lang === "RU"
        ) {
          await page.screenshot({
            path: "../gi-" + path.slice(1) + "-" + width + ".png",
            fullPage: true,
          })
        }
      }
    }
  }
  const payload = { email: "legacy@example.test", statusOnly: true }
  const send = (op, p) =>
    request.post("/api/club", { headers: { origin: baseURL }, data: { op, p } })
  expect((await send("otp", payload)).ok()).toBe(true)
  const result = await send("login", { ...payload, code: "123456" })
  expect(await result.json()).toEqual({ application: null })
  expect((await send("dashboard", {})).status()).toBe(403)
})
