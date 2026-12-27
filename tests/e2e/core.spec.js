import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(450);
  const welcome = page.getByRole("dialog");
  if (await welcome.isVisible().catch(()=>false)) {
    await page.getByRole("button",{name:"Let's begin"}).click();
    await expect(page.getByRole("status")).toContainText("Welcome to LIFE SYSTEMS.");
  }
});

test("academy completion persists after reload", async ({ page }) => {
  await page.goto("/#academy");
  await expect(page.locator(".lesson-card")).toHaveCount(20);
  await page.locator(".lesson-card").first().click();
  await page.getByRole("button",{name:"Mark complete"}).click();
  await expect(page.getByRole("status")).toContainText("Lesson completed.");
  await page.reload();
  await page.goto("/#academy");
  await expect(page.locator(".lesson-card").first()).toContainText("Complete");
});

test("assessment record saves to local backup and survives reload", async ({ page }) => {
  await page.goto("/#assessment");
  await page.getByRole("button",{name:/Add situation/}).click();
  await page.locator("#problemForm input[name=title]").fill("Persistence check");
  await page.locator("#problemForm textarea[name=description]").fill("A recurring observation.");
  await page.getByRole("button",{name:"Save situation"}).click();
  await expect(page.getByRole("status")).toContainText("Saved to this device.");
  await expect(page.getByText("Persistence check")).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("life-systems-state")));
  expect(saved.problems.some(p => p.title === "Persistence check")).toBe(true);
  await page.reload();
  await page.goto("/#assessment");
  await expect(page.getByText("Persistence check")).toBeVisible();
  await page.goto("/#settings");
  const downloadPromise=page.waitForEvent("download");
  await page.getByRole("button",{name:/Export full backup/}).click();
  const download=await downloadPromise;
  expect(download.suggestedFilename()).toContain("life-systems-backup");
});

test("map studio saves nodes, links, and renders interactive SVG", async ({ page }) => {
  await page.goto("/#maps");
  await page.getByRole("button",{name:/New map/}).click();
  await page.locator("#mapForm input[name=title]").fill("Energy and workload");
  await page.locator("#mapForm textarea[name=nodes]").fill("Stock: Energy\nFlow: Recovery rate\nVariable: Workload");
  await page.locator("#mapForm textarea[name=links]").fill("Energy -> Recovery rate: more energy may support recovery");
  await page.getByRole("button",{name:"Save map"}).click();
  await expect(page.getByRole("status")).toContainText("Saved to this device.");
  await page.getByRole("button",{name:"Open"}).click();
  const diagram=page.locator("svg[aria-label^='System map']");
  await expect(diagram).toBeVisible();
  await expect(diagram).toContainText("STOCK");
  await expect(diagram).toContainText("FLOW");
});

test("experiment actions and evidence reviews save", async ({ page }) => {
  await page.goto("/#projects");
  await page.getByRole("button",{name:/Design experiment/}).click();
  await page.locator("#projectForm input[name=title]").fill("Protect one recovery block");
  await page.locator("#projectForm textarea[name=hypothesis]").fill("If I protect a short break, then evening energy may improve.");
  await page.locator("#projectForm textarea[name=intervention]").fill("Take a 20-minute walk after work.");
  await page.getByRole("button",{name:"Save experiment"}).click();
  await expect(page.getByRole("status")).toContainText("Saved to this device.");
  await expect(page.getByText("Protect one recovery block")).toBeVisible();
  await page.getByRole("button",{name:"Log action"}).click();
  await page.locator("#actionForm textarea[name=action]").fill("Completed the planned recovery walk.");
  await page.getByRole("button",{name:"Save action"}).click();
  await expect(page.getByRole("status")).toContainText("Saved to this device.");
  await page.getByRole("button",{name:"Review evidence"}).click();
  await page.locator("#reviewForm textarea[name=outcome]").fill("Energy felt steadier on two evenings.");
  await page.locator("#reviewForm textarea[name=learning]").fill("Keep the test small and repeat for another week.");
  await page.getByRole("button",{name:"Save review"}).click();
  await expect(page.getByRole("status")).toContainText("Saved to this device.");
  await page.goto("/#measurements");
  await expect(page.getByText("Review history")).toBeVisible();
  await expect(page.getByText("Energy felt steadier on two evenings.")).toBeVisible();
});

test("measurement entries produce a trend chart", async ({ page }) => {
  await page.goto("/#measurements");
  await page.getByRole("button",{name:/Log measurement/}).click();
  await page.locator("#measurementForm input[name=name]").fill("Energy");
  await page.locator("#measurementForm input[name=value]").fill("6");
  await page.locator("#measurementForm input[name=unit]").fill("out of 10");
  await page.getByRole("button",{name:"Save measurement"}).click();
  await expect(page.getByRole("status")).toContainText("Saved to this device.");
  await expect(page.getByRole("heading",{name:"Energy"})).toBeVisible();
  await expect(page.locator('svg[aria-label^="Trend for"]')).toBeVisible();
});

test("mobile menu opens and navigation closes it", async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto("/#dashboard");
  await page.locator("#menuToggle").click();
  await expect(page.locator("#sidebar")).toHaveClass(/open/);
  await page.locator('#sidebar a[data-nav="assessment"]').click();
  await expect(page).toHaveURL(/#assessment$/);
  await expect(page.locator("#sidebar")).not.toHaveClass(/open/);
});

test("app shell remains available after going offline", async ({ page, context }) => {
  await page.goto("/");
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 10000 });
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("#view")).toContainText("Change the system");
  await context.setOffline(false);
});

test("validated JSON backup can be restored", async ({ page }) => {
  page.on("dialog", dialog => dialog.accept());
  await page.goto("/#settings");
  const backup = {
    app: "LIFE SYSTEMS",
    data: {
      version: 1,
      profile: { name: "Restored", theme: "dark", onboarded: true },
      lessons: {},
      problems: [],
      maps: [],
      projects: [],
      measurements: [],
      reviews: [],
      protocol: {},
      createdAt: new Date().toISOString()
    }
  };
  await page.locator("#importFile").setInputFiles({
    name: "life-systems-test-backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(backup))
  });
  await expect(page.getByRole("status")).toContainText("Backup restored");
  await page.goto("/#assessment");
  await expect(page.getByText("Nothing recorded yet")).toBeVisible();
});

test("one-page capstone protocol can be saved and reloaded", async ({ page }) => {
  await page.goto("/#academy");
  await page.locator("#protocolForm textarea[name=stock]").fill("Available energy is depleted by late work.");
  await page.locator("#protocolForm textarea[name=loop]").fill("Low energy slows tasks, extending work and further reducing recovery.");
  await page.locator("#protocolForm textarea[name=delay]").fill("Recovery takes several days to show up.");
  await page.locator("#protocolForm textarea[name=leverage]").fill("Change the work shutdown rule and protect recovery time.");
  await page.locator("#protocolForm input[name=evidence]").fill("Evening energy rating, 1–10");
  await page.getByRole("button",{name:"Save one-page protocol"}).click();
  await expect(page.getByRole("status")).toContainText("Saved to this device.");
  await page.reload();
  await page.goto("/#academy");
  await expect(page.locator("#protocolForm textarea[name=stock]")).toHaveValue("Available energy is depleted by late work.");
});
