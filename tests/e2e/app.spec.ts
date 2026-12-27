import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function reportFare(page: Page, fare: string) {
  await page.getByLabel("Fare for one person").fill(fare);
  await page.getByRole("button", { name: "Send report" }).click();
}

test("a passenger finds a route and reports a fare in isiZulu", async ({ page }) => {
  await page.goto("/zu");
  await page.getByLabel("Usuka kuphi?").fill("guguletu");
  await page.getByRole("button", { name: "Bheka imali" }).click();
  await page.getByRole("link", { name: /Gugulethu.*Claremont/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Gugulethu ukuya Claremont");
  await expect(page.getByText("Akukabikwa mali")).toBeVisible();

  await page.getByLabel("Imali yomuntu oyedwa").fill("R17,50");
  await page.getByRole("button", { name: "Thumela umbiko" }).click();
  await expect(page.getByText("Siyabonga!")).toBeVisible();
  await expect(page.getByText("R17.50", { exact: true })).toBeVisible();
  await expect(page.getByText("Kubike umgibeli oyedwa")).toBeVisible();
});

test("changing the language keeps the search", async ({ page }) => {
  await page.goto("/en?from=Bellville&to=Khayelitsha");
  await expect(page.getByRole("heading", { name: "2 routes found" })).toBeVisible();
  await page.getByRole("link", { name: "isiZulu" }).click();
  await expect(page).toHaveURL(/\/zu\?from=Bellville&to=Khayelitsha/);
  await expect(page.getByRole("heading", { name: "Kutholakale imizila engu-2" })).toBeVisible();
});

test("a second report for the same day and a wrong amount are explained", async ({ page }) => {
  await page.goto("/en/routes/grassy-park-to-retreat");
  await reportFare(page, "seventeen");
  await expect(page.getByText("Enter a fare between R5 and R1500")).toBeVisible();
  await reportFare(page, "14");
  await expect(page.getByText("Thank you!")).toBeVisible();
  await reportFare(page, "15");
  await expect(page.getByText("already reported this route")).toBeVisible();
});

test("a visited route works offline and the report is sent later", async ({ page, context }) => {
  const route = "/en/routes/nyanga-to-cape-town";
  await page.goto(route);
  await expect
    .poll(() =>
      page.evaluate(
        async (path) => Boolean(navigator.serviceWorker.controller && (await caches.match(path))),
        route,
      ),
    )
    .toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nyanga to Cape Town");
  await reportFare(page, "20");
  await expect(page.getByText("saved on this phone")).toBeVisible();
  await page.goto("/en/about");
  await expect(page.getByRole("heading", { name: "You are offline" })).toBeVisible();

  await context.setOffline(false);
  await page.goto(route);
  await expect(page.getByText("Reported by 1 passenger")).toBeVisible();
});

test("a passenger adds a missing route, then deletes their reports", async ({ page }) => {
  await page.goto("/en/add");
  await page.getByLabel("Where does the taxi leave from?").fill("Umlazi");
  await page.getByLabel("Where does it go?").fill("Durban Station");
  await page.getByLabel("Town or city").fill("Durban");
  await page.getByLabel("Fare for one person").fill("18");
  await page.getByRole("button", { name: "Add route" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Umlazi to Durban Station");
  await expect(page.getByText("R18", { exact: true })).toBeVisible();

  await page.goto("/en/about");
  await page.getByRole("button", { name: "Delete my reports" }).click();
  await expect(page.getByText("1 report was deleted.")).toBeVisible();
});

test("unknown pages and routes show a translated message", async ({ page }) => {
  for (const path of ["/zu/nothing/here", "/zu/routes/nowhere"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: "Asilitholanga lelo khasi" })).toBeVisible();
  }
});

for (const path of [
  "/zu",
  "/en?from=Bellville",
  "/en/routes/bellville-to-durbanville",
  "/zu/add",
  "/en/about",
]) {
  test(`${path} has no accessibility violations`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading").first()).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([]);
  });
}
