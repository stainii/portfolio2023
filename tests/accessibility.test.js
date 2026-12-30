import { expect, test } from '@playwright/test';

test('the keyboard reaches every title in the table of contents', async ({ page }) => {
	await page.goto('/projects/unionvms');
	const titles = page.getByRole('navigation', { name: 'Table of contents' }).getByRole('button');
	await expect(titles.first()).toBeVisible();

	await page.locator('.breadcrumbs a').focus();
	for (const title of await titles.all()) {
		await page.keyboard.press('Tab');
		await expect(title).toBeFocused();
	}
});

for (const key of ['Enter', 'Space']) {
	test(`${key} scrolls to a title in the table of contents`, async ({ page }) => {
		await page.goto('/projects/unionvms');
		const title = page
			.getByRole('navigation', { name: 'Table of contents' })
			.getByRole('button')
			.nth(1);
		await expect(title).not.toHaveAttribute('aria-current');

		await title.press(key);
		await expect(title).toHaveAttribute('aria-current', 'location');
		await expect(page.locator('.toc-content h2').first()).toBeInViewport();
	});
}

test('the breadcrumb marks the current page', async ({ page }) => {
	await page.goto('/projects/unionvms');
	await expect(page.locator('.breadcrumbs [aria-current="page"]')).toHaveText('UnionVMS');
});
