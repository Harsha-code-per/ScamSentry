import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function assertCleanPage(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations).toEqual([]);
}

test.describe('ScamSentry live production verification', () => {
  test('renders landing page, switches to Hindi, and navigates to scanner with zero a11y/CSP errors', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Pause before you tap/ })).toBeVisible();
    await assertCleanPage(page);

    await page.getByRole('button', { name: /Switch interface language/ }).click();
    await expect(page.getByRole('heading', { name: /लिंक दबाने से पहले रुकें/ })).toBeVisible();
    await assertCleanPage(page);

    await page.getByRole('button', { name: /English/ }).click();
    await page
      .locator('#landing-main')
      .getByRole('link', { name: 'Open Threat Scanner' })
      .first()
      .click();
    await expect(page.getByRole('heading', { name: /Threat Scanner/ })).toBeVisible();
    await assertCleanPage(page);

    expect(errors).toEqual([]);
  });

  test('runs keyboard-accessible scam scan, URL forensics, prevention drill, and blocks cross-site requests', async ({
    page,
    request,
  }) => {
    await page.goto('/app/scanner');
    await page.getByRole('button', { name: 'SBI KYC SMS' }).click();
    await page.getByLabel('Sent money / UPI').click();
    await page.getByRole('button', { name: 'Check Message' }).click();

    await expect(page.getByRole('heading', { name: /HIGH RISK/ })).toBeVisible();
    await expect(page.getByText(/Call 1930 immediately/)).toBeVisible();
    await assertCleanPage(page);

    await page.goto('/app/url-inspector');
    await page.getByRole('button', { name: 'Inspect Website Anatomy' }).click();
    await expect(page.getByText(/Suspected Brand Impersonation/)).toBeVisible();
    await assertCleanPage(page);

    await page.goto('/app/prevention');
    await expect(page.getByRole('button', { name: 'Flag as Scam' }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Flag as Scam' }).first().click();
    await expect(page.getByText(/Correct call!/).first()).toBeVisible();
    await assertCleanPage(page);

    const crossSite = await request.post('/api/analyze', {
      headers: {
        Origin: 'https://untrusted-site.example',
        'Content-Type': 'application/json',
      },
      data: { content: 'Test cross site block attempt' },
    });
    expect(crossSite.status()).toBe(403);
  });
});
