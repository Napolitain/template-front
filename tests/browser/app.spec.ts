import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('greets with text, never interpreting the name as markup', async ({ page }) => {
    await page.goto('/');
    const greeting = page.getByRole('status').getByRole('heading');
    await expect(greeting).toHaveText('Hello, world!');
    const name = page.getByLabel('Your name');
    await name.fill('  Ada  ');
    await expect(greeting).toHaveText('Hello, Ada!');
    await name.fill('<b>world</b>');
    await expect(greeting).toHaveText('Hello, <b>world</b>!');
    await expect(greeting.locator('*')).toHaveCount(0);
    await name.clear();
    await expect(greeting).toHaveText('Hello, world!');
});

test('allows local assets and denies inline script in the built page', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
    });
    await page.goto('/');
    await expect(page.getByRole('button')).toBeVisible();
    await expect(page.getByRole('img')).toHaveJSProperty('naturalWidth', 1000);
    expect(errors).toEqual([]);
    const blocked = await page.evaluate(
        () =>
            new Promise<string>((resolve) => {
                document.addEventListener(
                    'securitypolicyviolation',
                    (event) => {
                        resolve(event.blockedURI);
                    },
                    { once: true },
                );
                const script = document.createElement('script');
                script.textContent = 'document.title = "unexpected"';
                document.head.append(script);
            }),
    );
    expect(blocked).toBe('inline');
    await expect(page).not.toHaveTitle('unexpected');
});

test('fits a narrow screen and passes automated accessibility checks', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/');
    await page.getByLabel('Your name').fill('LongName'.repeat(6));
    await expect(page.getByRole('button')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        360,
    );
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
});

test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('shows the postcard and greeting with no inert controls', async ({ page }) => {
        await page.goto('/');
        await expect(page.getByRole('heading', { name: 'Hello, world!' })).toBeVisible();
        await expect(page.getByRole('img')).toBeVisible();
        await expect(page.getByRole('button')).toBeHidden();
        await expect(page.getByRole('textbox')).toBeHidden();
    });
});
