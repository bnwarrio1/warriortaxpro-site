# warriortaxpro-site
## Layout tests

Use Node.js 22 or newer and run `npm ci`. On Windows the viewport test uses
Microsoft Edge. On other platforms run `npx playwright-core install chromium`
once. Run `npm test` for the full suite or `node --test tests/viewport.test.js`
for the browser checks alone. Set `PRO_SITE_LIVE=1` to check the published site
instead of the checkout.

The browser measures the document and body of every top-level HTML page at
320, 375, 481, 768, 1024 and 1440 CSS pixels. Allow Google Fonts to load to
reproduce the production typography. The test disables the enrollment refresh
in the browser to measure the local fallback page.
