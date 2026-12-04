import { expect, test } from '@playwright/test';

const blockedPaths = [
  /\/b\/customer\/api\/cart\/(?:update|remove|reset|add)(?:\/|$)/i,
  /\/b\/customer\/api\/(?:coupon|voucher)(?:\/|$)/i,
  /\/b\/api\/(?:payment|checkout)(?:\/|$)/i,
  /\/(?:checkout-payment|place-order|create-order)(?:\/|$)/i,
];

const paymentGatewayHost = /(?:^|\.)(?:razorpay|payu|cashfree|ccavenue|billdesk|juspay)\./i;
const readOnlyMethods = new Set(['GET', 'HEAD']);

test('guest-only production homepage smoke is read-only', async ({ page, context }) => {
  const initialState = await context.storageState();
  expect(initialState.cookies, 'guest context must start without cookies').toHaveLength(0);
  expect(initialState.origins, 'guest context must start without local storage').toHaveLength(0);

  const blockedSensitiveRequests: string[] = [];

  await context.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const isSangeethaHost =
      url.hostname === 'sangeetha.com' || url.hostname.endsWith('.sangeetha.com');
    const sensitivePath = blockedPaths.some((pattern) => pattern.test(url.pathname));
    const gatewayHost = paymentGatewayHost.test(url.hostname);
    const nonReadOnlySiteRequest = isSangeethaHost && !readOnlyMethods.has(request.method());

    if (sensitivePath || gatewayHost || nonReadOnlySiteRequest) {
      if (sensitivePath || gatewayHost) {
        blockedSensitiveRequests.push(`${request.method()} ${url.hostname}${url.pathname}`);
      }
      await route.abort('blockedbyclient');
      return;
    }

    await route.continue();
  });

  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });

  expect(response, 'homepage navigation should return a response').not.toBeNull();
  expect(response!.status(), 'homepage should respond successfully').toBeLessThan(400);
  await expect(page).toHaveTitle(/sangeetha/i);

  const finalHost = new URL(page.url()).hostname;
  expect(['www.sangeetha.com', 'sangeetha.com']).toContain(finalHost);

  const finalState = await context.storageState();
  const authCookieNames = finalState.cookies
    .map((cookie) => cookie.name)
    .filter((name) => /auth|token|jwt|session|customer|login/i.test(name));
  expect(authCookieNames, 'guest homepage must not establish authentication cookies').toEqual([]);

  const authSignals = await page.evaluate(() => {
    const storage = [localStorage, sessionStorage];
    return storage.some((store) =>
      ['userAuthTokenData', 'jwtoken'].some((key) => Boolean(store.getItem(key))),
    );
  });
  expect(authSignals, 'guest homepage must not establish a customer auth token').toBe(false);
  expect(
    blockedSensitiveRequests,
    'homepage must not attempt cart, coupon, checkout or payment operations',
  ).toEqual([]);
});
