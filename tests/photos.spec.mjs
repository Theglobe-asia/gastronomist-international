import { test, expect } from "@playwright/test"
import { randomBytes } from "node:crypto"
import sharp from "sharp"

test("Large uploads, independent galleries, reordering and saving over ten images", async ({
  page,
}) => {
  await page.route("**/*", (r) =>
    r.request().url().startsWith("http://127.0.0.1:3415/")
      ? r.continue()
      : r.abort(),
  )
  const button = (name) =>
    page.getByRole("button", { name, exact: true }).first()
  await page.goto("/portal", { waitUntil: "networkidle" })
  await page.locator("[name=serial]").fill("DEMO-1")
  await button("Continue").click()
  await page.locator("[name=code]").fill("123456")
  await button("Continue").click()
  await page.locator(".gc-member-pass").waitFor()
  const photos = page.locator(".gc-media img")
  const upload = page.locator("input[type=file]")
  const card = (title) => page.locator(".gs-work").filter({ hasText: title })
  await page.goto("/portal/recipe")
  await button("New recipe").click()
  await page.getByLabel("Title *").fill("Photo test – saffron")
  const large = await sharp(randomBytes(2200 * 1300 * 3), {
    raw: { width: 2200, height: 1300, channels: 3 },
  })
    .png()
    .toBuffer()
  expect(large.length).toBeGreaterThan(4000000)
  const sent = page.waitForResponse(
    (r) =>
      r.url().endsWith("/api/club") &&
      r.request().headers()["content-type"]?.startsWith("image/"),
    { timeout: 25000 },
  )
  await upload.setInputFiles({
    name: "large.png",
    mimeType: "image/png",
    buffer: large,
  })
  const response = await sent
  expect(response.status()).toBe(200)
  const transmitted = response.request().postDataBuffer().length
  const stored = Number(response.headers()["x-photo-bytes"])
  console.log(
    "Photo bytes (original / upload / stored)",
    large.length,
    transmitted,
    stored,
  )
  expect(transmitted).toBeLessThan(4000000)
  expect(stored).toBeGreaterThan(0)
  expect(stored).toBeLessThanOrEqual(160000)
  await expect(photos).toHaveCount(1)
  const first = await photos.first().getAttribute("src")
  const raw = await page.request.get(first)
  expect(raw.headers()["content-type"]).toBe("image/webp")
  expect((await raw.body()).length).toBe(stored)
  const inputs = await Promise.all(
    Array.from({ length: 10 }, async (_, i) => ({
      name: "test-" + i + ".png",
      mimeType: "image/png",
      buffer: await sharp({
        create: {
          width: 100,
          height: 80,
          channels: 3,
          background: { r: i * 24, g: 170, b: 125 },
        },
      })
        .png()
        .toBuffer(),
    })),
  )
  await upload.setInputFiles(inputs)
  await expect(photos).toHaveCount(11, { timeout: 25000 })
  await expect(page.locator(".gp-storage")).toContainText("80 MB")
  await button("Move earlier 2").click()
  await expect(photos.nth(1)).toHaveAttribute("src", first)
  await button("Remove photo 1").click()
  await button("Restore removed photo").click()
  await expect(photos.nth(1)).toHaveAttribute("src", first)
  await button("Move earlier 2").click()
  await expect(photos).toHaveCount(11)
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 850 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
    if (process.env.GI_PHOTO_SHOTS && [320, 1366].includes(width)) {
      await page.locator(".gp-photos").scrollIntoViewIfNeeded()
      await page.screenshot({
        path: "../gallery" + width + ".png",
        fullPage: true,
      })
    }
  }
  await button("Save private draft").click()
  await expect(card("Photo test – saffron")).toBeVisible()
  await card("Photo test – saffron")
    .getByRole("button", { name: "Duplicate" })
    .click()
  await expect(photos).toHaveCount(0)
  await button("Cancel").click()
  await button("New recipe").click()
  await expect(photos).toHaveCount(0)
  await button("Cancel").click()
  await page.goto("/portal/profile")
  await button("Create portfolio").click()
  await expect(photos).toHaveCount(0)
  await page.getByLabel("Display name *").fill("Gallery Chef")
  await upload.setInputFiles("public/portal/icon-192.png")
  await expect(photos).toHaveCount(1)
  await expect(photos.first()).not.toHaveAttribute("src", first)
  await button("RU").click()
  await expect(page.locator(".gp-storage")).toContainText("80 МБ")
  await button("EN").click()
  await button("Save private draft").click()
  await expect(card("Gallery Chef")).toBeVisible()
  await page.goto("/portal/recipe")
  await card("Photo test – saffron")
    .getByRole("button", { name: "Edit" })
    .click()
  await expect(photos).toHaveCount(11)
  await expect(photos.first()).toHaveAttribute("src", first)
  await expect(page.locator(".gp-unused")).toHaveCount(0)
  await button("Remove photo 11").click()
  await button("Save private draft").click()
  await card("Photo test – saffron")
    .getByRole("button", { name: "Edit" })
    .click()
  await expect(photos).toHaveCount(10)
  await page.locator(".gp-unused summary").click()
  await expect(page.locator(".gp-unused img")).toHaveCount(1)
  page.once("dialog", (dialog) => dialog.accept())
  await button("Delete unused image").click()
  await expect(page.locator(".gp-unused")).toHaveCount(0)
  await expect(photos).toHaveCount(10)
})
