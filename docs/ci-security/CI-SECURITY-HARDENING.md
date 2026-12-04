# CI security hardening plan

## Status

This branch replaces the legacy scheduled authenticated regression pipeline with a guest-only, read-only smoke check. The authenticated daily and extended suites are intentionally retired until a separately approved disposable QA identity and non-production execution policy exist.

The GitHub Actions workflows were previously disabled manually. This branch does not enable or dispatch any workflow.

## Design

- The recurring smoke check runs on a GitHub-hosted Ubuntu runner, not the self-hosted Windows runner.
- The dedicated Playwright config does not load storage state, secrets, or any authenticated project.
- The only CI spec directly opens the public homepage; it does not click shopping, cart, checkout, coupon, address, or payment controls.
- The config pins the target to `https://www.sangeetha.com`.
- Cart mutation, coupon, checkout, payment and payment-gateway requests are blocked by a route guard.
- Screenshots, video, traces and artifact uploads are disabled.
- Workflow permissions are read-only.
- The smoke job removes its transient Playwright output directory after execution.
- Daily and extended authenticated workflows are manual-only retirement notices; they do not load secrets or execute tests.

## Authenticated pipeline policy

No unattended authenticated pipeline is included. The existing personal account remains for attended, explicitly approved local testing only. Do not add the personal session, `AUTH_STATE_BASE64`, `AUTH_STATE_JSON`, or any employee/customer session to GitHub Actions.

A future authenticated CI workflow must require:
1. A dedicated disposable QA identity approved for automation.
2. A non-production target.
3. An account identity allowlist verified before any browser test.
4. Explicit per-test mutation permissions and server-side cleanup.
5. No payment, order submission, address/profile mutation, or fulfilment.
6. No traces, videos, screenshots, or raw authenticated artifacts.

## Security follow-ups not implemented here

- Revoke any still-live Production session from the Sangeetha account UI.
- Confirm who created the former CI secret and which source file supplied it.
- Review the account's cart/order history for unexpected activity.
- Confirm the provenance and test-only status of the payment-card fixture. A static scan found one distinct Luhn-valid card-like value repeated in `features/card-payment-validation.feature` and `tests/production/production-payment-post-launch-regression.spec.ts`. Luhn validity does not establish that it is a gateway test card. Do not execute these card-entry scenarios or treat the value as safe until the payment-gateway owner confirms its provenance. If it is not a sanctioned test PAN, remove it from source and assess repository-history cleanup/credential-rotation requirements.
- Perform repository-wide history scanning/secret rotation with the relevant owners if additional live credentials are found.

## Validation limitations

This branch was prepared through GitHub's repository API. Tests were not executed in a local checkout or in GitHub Actions. Review and run the guest-only unit/browser test in an isolated pre-merge environment before enabling the smoke schedule.
