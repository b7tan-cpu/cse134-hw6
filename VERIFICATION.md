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

- GitHub Pages deployment succeeded: https://github.com/b7tan-cpu/cse134-hw6/actions/runs/47236999867
- Public homepage returned HTTP 200 without authentication.
- Every deployed file (seven HTML pages, four SVG assets, three scripts, and CSS) matched the local build byte for byte, including nested project URLs under `/cse134-hw6/`.
- `TEST_BASE_URL=https://b7tan-cpu.github.io/cse134-hw6/ npm test` passed both suites. The deployed browser checks covered keyboard activation, persisted mode, HTTP/network/data errors, retry, themes, mobile overflow, blocked storage, and navigation through all detail pages with JavaScript disabled.
- Real API success, request blocking after load, and retry after unblocking were also checked on the deployed component without response fixtures. Two commits were displayed on success; stale commits stayed visible during the blocked request; retry loaded the two live commits without a reload.
- Fresh checkout at `/tmp/cse134-hw6-fresh-check`: cloned the public repository, ran `npm ci --ignore-scripts`, `npm run build`, and `node --test tests/build.test.cjs`; all passed. The Pages workflow separately ran ordinary `npm ci` and the same build/check on Ubuntu.

The browser tests write disposable screenshots into ignored `test-results/`. Published documentation screenshots under `docs/` show the equivalent local live-API checks and the preserved AI response. No synthetic test string appears in the production content.

## Submission URL compatibility correction

The first Gradescope report said that the component URL ending in `#source-activity` did not load, with response `None`. A browser check reproduced a null navigation response when visiting the already-open page with that fragment: this is same-document navigation, without a new HTTP document response. The grader implementation is not available, so this explains a likely compatibility issue rather than proving its internal cause.

`links.txt` line 4 and the README now use the canonical component page URL without a fragment: https://b7tan-cpu.github.io/cse134-hw6/projects/accessible-portfolio/ . A fresh navigation returned HTTP 200, the page contained one `repo-activity` element, and the real API loaded two commits. The component remains in its original labeled section. Re-upload the corrected `links.txt` for a new grading run; the previous submission retains its original file. This change does not establish that other automatic deductions are resolved.
