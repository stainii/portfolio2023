import { expect, test } from '@playwright/test';

test('the home page links to a project', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByText("I'm Stijn").first()).toBeVisible();

	await page.locator('a[href*="projects/vdab"]').first().click();
	await expect(page).toHaveURL(/\/projects\/vdab$/);
	await expect(page.locator('.toc-content h1').first()).toHaveText(
		'Vind een werknemer en vacature'
	);
});

test('every page has its own title and description', async ({ page }) => {
	const description = page.locator('meta[name="description"]');

	await page.goto('/');
	await expect(page).toHaveTitle('Stijn Hooft – Software engineer, Java & web');
	await expect(description).toHaveAttribute('content', /^Portfolio of Stijn Hooft/);

	// the title must also change without a full page load
	await page.locator('a[href="/projects/unionvms"]').click();
	await expect(page).toHaveTitle('UnionVMS – Stijn Hooft');
	await expect(description).toHaveCount(1);
	await expect(description).toHaveAttribute('content', /^The European fishery business/);

	await page.goto('/labs/does-not-exist');
	await expect(page).toHaveTitle('404: Not found – Stijn Hooft');
});

test('a detail page shows its photos', async ({ page }) => {
	await page.goto('/projects/vdab');
	const photo = page.locator('.images img').first();
	await expect(photo).toBeVisible();
	await expect(photo).not.toHaveJSProperty('naturalWidth', 0);
});

test('an unknown page gives a 404', async ({ page }) => {
	const response = await page.goto('/labs/does-not-exist');
	expect(response?.status()).toBe(404);
});

test('the home page links to a lab', async ({ page }) => {
	await page.goto('/');
	await page.locator('a[href="/labs/birthlist"]').click();
	await expect(page).toHaveURL(/\/labs\/birthlist$/);
});

test('the breadcrumb of a lab leads back to the labs', async ({ page }) => {
	await page.goto('/labs/birthlist');
	await page.locator('.breadcrumbs').getByRole('link', { name: 'labs' }).click();
	await expect(page.locator('.container')).toHaveCount(1);
	await expect
		.poll(async () => Math.abs((await page.locator('#labs').boundingBox())?.y ?? Infinity))
		.toBeLessThan(150);
});
