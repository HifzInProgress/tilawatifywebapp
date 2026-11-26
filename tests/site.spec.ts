import { expect, test } from "@playwright/test";

const origin = "http://localhost:5173";
const apk =
  "https://github.com/tilawatify-app/Tilawatifyapp/releases/download/v1.0.0/Tilawatify.apk";
const paths = ["/", "/features", "/reciters", "/pro", "/download"];

test("all five pages render with exact official download links", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const path of paths) {
    await page.goto(origin + path);
    await expect(page.locator("main h1")).toBeVisible();
    const downloads = page.locator("a.button-primary");
    expect(await downloads.count()).toBeGreaterThanOrEqual(2);
    for (const link of await downloads.all())
      await expect(link).toHaveAttribute("href", apk);
    await expect(page.locator(".site-header .logo img")).toHaveJSProperty(
      "naturalWidth",
      1254,
    );
  }
  expect(errors).toEqual([]);
});

test("navigation transitions work across all pages", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(origin);
  for (const path of ["/features", "/reciters", "/pro", "/download", "/"]) {
    await page
      .getByRole("navigation", { name: "Main navigation", exact: true })
      .locator(`a[href="${path}"]`)
      .click();
    await expect(page).toHaveURL(origin + path);
    await expect(page.locator("main h1")).toBeVisible();
  }
});

test("reciter search, filters, favourites and accessible modal work", async ({
  page,
}) => {
  await page.goto(origin + "/reciters");
  await expect(page.locator(".reciter-card")).toHaveCount(7);
  await page.getByRole("button", { name: "Melodic", exact: true }).click();
  await expect(page.locator(".reciter-card")).toHaveCount(2);
  await page.getByRole("button", { name: "All voices", exact: true }).click();
  await page
    .getByRole("searchbox", { name: "Search reciters" })
    .fill("Mishary");
  await expect(page.locator(".reciter-card")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Save Mishary Rashid Alafasy", exact: true })
    .click();
  await page.getByRole("button", { name: "Saved voices", exact: true }).click();
  await expect(page.locator(".reciter-card")).toHaveCount(1);
  await page
    .getByRole("button", {
      name: "Explore Mishary Rashid Alafasy",
      exact: true,
    })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page
      .getByRole("dialog")
      .getByRole("heading", { name: "Mishary Rashid Alafasy" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", {
      name: "Unsave Mishary Rashid Alafasy",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("searchbox", { name: "Search reciters" })
    .fill("unknown name");
  await expect(
    page.getByRole("heading", { name: "No voices found, just yet." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Explore all voices" }).click();
  await expect(page.locator(".reciter-card")).toHaveCount(7);
});

test("feature explorer supports interactive tracker, playlists and theme", async ({
  page,
}) => {
  await page.goto(origin + "/features");
  await page.getByRole("tab", { name: /A journey/ }).click();
  await expect(page.locator(".hifz-demo-progress strong")).toContainText("1");
  await page.getByRole("button", { name: /113 Al-Falaq/ }).click();
  await expect(page.locator(".hifz-demo-progress strong")).toContainText("2");
  await page.getByRole("tab", { name: /listening space/ }).click();
  await page.getByRole("button", { name: "Try naming your playlist" }).click();
  await page
    .getByRole("textbox", { name: "Preview playlist name" })
    .fill("Morning reflections");
  await page
    .getByRole("button", { name: "Save preview playlist name" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Morning reflections" }),
  ).toBeVisible();
  await page.getByRole("tab", { name: /Less distraction/ }).click();
  await page.getByRole("button", { name: "Compare a light interface" }).click();
  await expect(page.locator(".midnight-preview")).toHaveClass(/day/);
  await page.getByRole("tab", { name: /Your peace/ }).click();
  await page.getByRole("button", { name: /Connected. Ready/ }).click();
  await expect(
    page.getByRole("button", { name: /You are offline/ }),
  ).toBeVisible();
});

test("Pro walkthrough and download installation guide respond", async ({
  page,
}) => {
  await page.goto(origin + "/pro");
  await page.getByRole("button", { name: /03 Redeem. Reconnect/ }).click();
  await expect(
    page.getByRole("button", { name: /View Pro Plan/ }),
  ).toBeVisible();
  await page.goto(origin + "/download");
  await page
    .getByRole("button", { name: "Release details & file verification" })
    .click();
  await expect(page.locator(".checksum-value code")).toHaveText(
    "336f62d0032e9be0db0274eddf148141a30abcc07c40eafd016636052e64247e",
  );
  await page.getByRole("button", { name: /02 ALLOW THIS SOURCE/ }).click();
  await expect(
    page.getByText("A quick note about Android security."),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Is Tilawatify available on iPhone?" })
    .click();
  await expect(
    page.getByText(/This release is for Android only/),
  ).toBeVisible();
});

test("all pages fit desktop, tablet and mobile viewports", async ({ page }) => {
  for (const width of [1440, 900, 768, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths) {
      await page.goto(origin + path);
      await expect(page.locator("main h1")).toBeVisible();
      await page.waitForTimeout(350);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
        `${path} at ${width}px`,
      ).toBeTruthy();
    }
  }
});

test("mobile menu routes and closes correctly", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin);
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  const navigation = page.getByRole("navigation", {
    name: "Mobile navigation",
    exact: true,
  });
  await expect(navigation).toBeVisible();
  await navigation.getByRole("link", { name: /Reciters/ }).click();
  await expect(page).toHaveURL(origin + "/reciters");
  await expect(navigation).not.toBeVisible();
  await expect(page.locator("main h1")).toBeVisible();
});

test("real recitation audio plays and player controls work", async ({
  page,
}) => {
  await page.goto(origin + "/reciters");
  await page
    .getByRole("button", {
      name: "Play Al-Fatihah by Mishary Rashid Alafasy",
      exact: true,
    })
    .click();
  await expect
    .poll(
      async () => page.locator("audio").evaluate((audio) => audio.currentTime),
      { timeout: 30000 },
    )
    .toBeGreaterThan(0);
  await page
    .getByRole("button", { name: "Pause recitation", exact: true })
    .click();
  await expect(page.locator("audio")).toHaveJSProperty("paused", true);
  await page
    .getByRole("button", { name: "Mute recitation", exact: true })
    .click();
  await expect(page.locator("audio")).toHaveJSProperty("muted", true);
  await page.getByRole("button", { name: "Close audio player" }).click();
  await expect(
    page.getByRole("complementary", { name: "Recitation preview player" }),
  ).not.toBeVisible();
});

test("audio failures show a helpful fallback instead of a stuck loader", async ({
  page,
}) => {
  await page.route("https://cdn.mp3quran.net/**", (route) =>
    route.abort("failed"),
  );
  await page.goto(origin + "/reciters");
  await page
    .getByRole("button", {
      name: "Play Al-Fatihah by Mishary Rashid Alafasy",
      exact: true,
    })
    .click();
  await expect(page.locator(".player-error")).toHaveText(
    "This preview could not load. Please try again or listen in the app.",
  );
  await expect(page.locator(".player-play .spin")).not.toBeVisible();
});

test("reduced-motion preference disables ambient and phone animations", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(origin);
  const duration = await page
    .locator(".phone-float")
    .evaluate((phone) => getComputedStyle(phone).animationDuration);
  expect(duration).toBe("1e-05s");
});

test("live download counter increments on any Download button and survives link independence", async ({
  page,
}) => {
  // Deterministic mock for the public counter service.
  let remote = 1284;
  await page.route(
    "https://abacus.jasoncameron.dev/get/tilawatify-app/website-downloads",
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ value: remote }),
      }),
  );
  await page.route(
    "https://abacus.jasoncameron.dev/hit/tilawatify-app/website-downloads",
    (route) => {
      remote += 1;
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ value: remote }),
      });
    },
  );
  await page.route(
    "https://github.com/tilawatify-app/Tilawatifyapp/releases/**",
    (route) =>
      route.fulfill({
        status: 200,
        headers: {
          "content-type": "application/vnd.android.package-archive",
          "content-disposition": 'attachment; filename="Tilawatify.apk"',
        },
        body: "apk",
      }),
  );

  await page.goto(origin + "/download");
  const banner = page.locator(".download-counter-banner");
  await expect(banner).toContainText("1,284");
  await page.locator(".download-card .download-main-button").click();
  await expect(banner).toContainText("1,285");
  await page.reload();
  await expect(banner).toContainText("1,285");
  // The compact live counter also appears next to download CTAs on other pages.
  await page.goto(origin + "/");
  await expect(
    page.locator(".download-counter-compact").first(),
  ).toContainText("1,285");
});

test("download counter degrades gracefully when the endpoint is unreachable", async ({
  page,
}) => {
  await page.route("https://abacus.jasoncameron.dev/**", (route) =>
    route.abort("failed"),
  );
  await page.route(
    "https://github.com/tilawatify-app/Tilawatifyapp/releases/**",
    (route) =>
      route.fulfill({
        status: 200,
        headers: {
          "content-type": "application/vnd.android.package-archive",
          "content-disposition": 'attachment; filename="Tilawatify.apk"',
        },
        body: "apk",
      }),
  );
  await page.goto(origin + "/download");
  await page.locator(".download-card .download-main-button").click();
  await expect(page.locator(".download-counter-banner")).toContainText(/[1-9]/);
  await page.reload();
  await expect(page.locator(".download-counter-banner")).toContainText(/[1-9]/);
});

test("free users cannot seek, scrub or rewind — upgrade prompt shows the monthly price", async ({
  page,
}) => {
  await page.route("https://abacus.jasoncameron.dev/**", (route) =>
    route.abort("failed"),
  );
  await page.goto(origin + "/reciters");
  await page
    .getByRole("button", {
      name: "Play Al-Fatihah by Mishary Rashid Alafasy",
      exact: true,
    })
    .click();
  await expect(page.locator(".audio-player")).toBeVisible();
  await expect(page.locator(".seek-lock")).toBeVisible();
  await expect(
    page.locator('input[aria-label="Recitation progress"]'),
  ).toHaveCount(0);
  await page.locator(".seek-lock").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("500 per month");
  await expect(dialog).toContainText("Audio downloads included");
  await expect(
    dialog.getByRole("link", { name: /Get Tilawatify Pro/ }),
  ).toBeVisible();
  // The page must never reveal the buyer-only code.
  await expect(page.locator("body")).not.toContainText(
    ["TILAWATIFY", "PRO0"].join(""),
  );
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
});

test("Pro plan is revealed on request; discount code applies 10 percent off and persists", async ({
  page,
}) => {
  await page.goto(origin + "/pro");
  // Nothing about the plan or codes is shown by default.
  await expect(page.getByRole("textbox", { name: "Redeem code" })).toHaveCount(
    0,
  );
  await expect(page.locator("body")).not.toContainText("Tilawatify10");
  await page.getByRole("button", { name: /View Pro Plan/ }).click();

  await expect(page.getByText("500", { exact: true })).toBeVisible();
  await expect(page.getByText(/per month/).first()).toBeVisible();
  await expect(page.getByText("Audio downloads included")).toBeVisible();
  await expect(page.getByText(/or redeem code/i)).toBeVisible();
  // The 10 percent off invitation is shown with its code.
  await expect(
    page.getByText("Redeem code for 10 percent off", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Tilawatify10")).toBeVisible();

  // Invalid codes are rejected with a helpful message.
  await page
    .getByRole("textbox", { name: "Redeem code" })
    .fill("definitely-not-a-code");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "That code doesn’t look right",
  );

  // The 10% discount code applies and persists across reloads.
  await page.getByRole("textbox", { name: "Redeem code" }).fill("Tilawatify10");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByText(/450/).first()).toBeVisible();
  await expect(
    page.getByText(/10% off applied — enjoy Pro/i),
  ).toBeVisible();
  await expect(
    page.locator('.plan-price[aria-label*="450 per month"]'),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.locator('.plan-price[aria-label*="450 per month"]'),
  ).toBeVisible();
  await expect(page.locator("body")).not.toContainText(
    ["TILAWATIFY", "PRO0"].join(""),
  );
});

test("buyer redeem code unlocks Pro on this device and re-enables seeking", async ({
  page,
}) => {
  await page.goto(origin + "/pro");
  await page.getByRole("button", { name: /View Pro Plan/ }).click();
  // Buyer-only code — never rendered anywhere in the UI.
  const buyerCode = ["TILAWATIFY", "PRO0"].join("");
  await page.getByRole("textbox", { name: "Redeem code" }).fill(buyerCode);
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(
    page.getByRole("heading", { name: /Welcome to/ }),
  ).toBeVisible();
  await expect(page.locator(".nav-pro-chip")).toBeVisible();
  await expect(page.locator("body")).not.toContainText(buyerCode);

  await page.goto(origin + "/reciters");
  await page
    .getByRole("button", {
      name: "Play Al-Fatihah by Mishary Rashid Alafasy",
      exact: true,
    })
    .click();
  await expect(page.locator(".audio-player")).toBeVisible();
  await expect(page.locator(".seek-lock")).toHaveCount(0);
  await expect(
    page.locator('input[aria-label="Recitation progress"]'),
  ).toBeVisible();
  await expect(page.locator("body")).not.toContainText(buyerCode);
});

test("home showcases the top three Qaris — Sudais, Maher and Yasser", async ({
  page,
}) => {
  await page.goto(origin + "/");
  const section = page.locator(".featured-section");
  await expect(section.locator("h2")).toContainText("Meet our");
  await expect(section.locator("h2")).toContainText("top Qari Quran");
  await expect(section).toContainText("Abdul Rahman Al-Sudais");
  await expect(section).toContainText("Maher Al-Muaiqly");
  await expect(section).toContainText("Yasser Al-Dossari");
  await expect(section).not.toContainText("Mishary");
  await expect(section.locator("img")).toHaveCount(3);
});
