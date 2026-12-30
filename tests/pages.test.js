import { expect, test } from '@playwright/test';

test('the home page links to a project', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByText("I'm Stijn").first()).toBeVisible();

	await page.locator('a[href*="projects/vdab"]').first().click();
	await expect(page).toHaveURL(/\/projects\/vdab$/);
	await expect(page.locator('.toc-content h1').first()).toHaveText('Vind een werknemer en vacature');
});

test('a detail page shows its photos', async ({ page }) => {
	await page.goto('/projects/vdab');
	const photo = page.locator('.images img').first();
	await expect(photo).toBeVisible();
	await expect.poll(() => photo.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
});

test('an unknown page gives a 404', async ({ page }) => {
	const response = await page.goto('/blog/does-not-exist');
	expect(response.status()).toBe(404);
});
