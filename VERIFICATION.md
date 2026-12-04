# Verification record

Date: December 3, 2026 (America/Los_Angeles). Node 24.14.1, npm 11.11.0, installed Google Chrome, Playwright 1.58.2.

## Completed locally

- `npm run build`: seven HTML pages plus shared scripts, CSS, and four SVG assets.
- `npm test`: both suites passed. The rebuild suite removes the third entry, builds two detail pages, adds the third object through the content source only, and confirms the new index link and direct detail page. A shared footer edit then reaches all seven pages. All generated relative links and assets resolve.
- The browser suite activates the surrounding compact control and component refresh with Enter; reload restores compact mode. Blocked localStorage still permits interaction. The shadow-DOM styles change with the site theme.
- Controlled HTTP 403, malformed JSON shape, and network rejection each show an error and retry control; existing successful content is retained with its fetch timestamp. An initial failed request leaves no invented content. Retrying succeeds without a page reload.
- A remote string containing `<img src=x onerror=alert(1)>` is displayed as literal text; no image element is created from it. This is deliberately synthetic test data.
- With JavaScript disabled, navigation, all three detail pages, and the GitHub history fallback work.
- At a 375px viewport the detail page has no horizontal document overflow. Focus rings and both theme token sets are verified.
- Separately from fixtures, the real public GitHub API loaded **two** commits. A subsequent request was blocked after the page loaded, then unblocked. **Try again** fetched the live data successfully without reloading. The endpoint returns up to three commits, depending on the available history.

## Screenshots

- `docs/live-success.png`: actual GitHub response in the component.
- `docs/live-failure.png`: blocked request after success, previous data retained and retry available.
- `docs/live-retry.png`: real response after restoring access and retrying.
- `docs/ai-review.png`: readable rendered record of the AI review; original text, prompt, and excerpt are also included.

Screenshots record a moment in time. Commit count and messages can change. Automated fixtures are not passed off as live data.

## Deployment verification

Public deployment and fresh-checkout verification are recorded here after publication.
