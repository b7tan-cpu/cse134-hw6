# Homework 6 — Binteng Tan

An Eleventy portfolio migrated from HW5, with shared layouts, a generated project collection, and a useful GitHub activity Web Component. Two entries remain clearly labeled proposals; the third documents the implemented portfolio. AI assisted with implementation, documentation, and verification. Review the walkthrough and code before submission.

## Links

- Repository: https://github.com/b7tan-cpu/cse134-hw6
- Homepage: https://b7tan-cpu.github.io/cse134-hw6/
- Collection: https://b7tan-cpu.github.io/cse134-hw6/projects/
- Component: https://b7tan-cpu.github.io/cse134-hw6/projects/accessible-portfolio/#source-activity

## Build and preview

Tested with Node.js **24.14.1** and npm **11.11.0**. Node 22 or newer is required. From a fresh checkout:

```sh
git clone https://github.com/b7tan-cpu/cse134-hw6.git
cd cse134-hw6
npm ci
npm run build
npm run preview
```

Open http://127.0.0.1:8086/. `npm run preview` serves the finished **_site/** output; `npm run dev` rebuilds source changes while serving locally. Keep the trailing slash on directory URLs. The preview server redirects slashless directory requests. All site links and assets are relative, including on nested pages, so the build works under `/cse134-hw6/` or at a host root. Only the GitHub API and external profile/source links use absolute external addresses.

To run verification with Google Chrome installed:

```sh
# Keep npm run preview running in another terminal.
npm test
```

The build test needs no browser. The browser test launches installed Chrome; use `PLAYWRIGHT_CHANNEL=chromium` after installing Playwright Chromium if Chrome is unavailable. To test another hosted build: `TEST_BASE_URL=https://your-host/path/ npm test`.

## Rebuild checks for Parts 1 and 2

`src/_includes/layout.njk` owns the shared navigation and footer; `src/styles.css` supplies both themes and responsive layout. Home, About, Contact, and Projects were migrated from HW5. The two project proposals retain their original scope and wireframe assets. The HW5 SSG exercise is now the main root project; unrelated demos and duplicate pages were not copied.

Change the footer sentence in the shared layout, rebuild, and check [Home](https://b7tan-cpu.github.io/cse134-hw6/), [About](https://b7tan-cpu.github.io/cse134-hw6/about/), [Contact](https://b7tan-cpu.github.io/cse134-hw6/contact/), and the project pages. `tests/build.test.cjs` performs this in an isolated temporary source copy and confirms the edit reaches all seven pages.

The single collection source is `src/_data/projects.json`. `src/projects.njk` generates the index and `src/project.njk` uses Eleventy pagination to generate every detail page. Start with the first two objects, build, then add the third Accessible Portfolio object back through the JSON file alone. Rebuild and inspect the [collection](https://b7tan-cpu.github.io/cse134-hw6/projects/) and [new detail](https://b7tan-cpu.github.io/cse134-hw6/projects/accessible-portfolio/). The automated rebuild test confirms the detail is absent before the addition and present afterwards, checks the new index link, then resolves local assets and links across the output. Templates are unchanged during the addition. These pages are complete static HTML.

## Portfolio Walkthrough

### 1. Visitor task and design decisions

This site is for someone evaluating my web coursework and project ideas, such as a recruiter or class reviewer. A concrete task is to inspect the implementation history behind the portfolio. From the deployed homepage, choose **Projects**, then **Accessible Portfolio**, then **Recent source activity**. Read the latest commit summaries and open a commit to inspect its diff. The surrounding **Use compact view** control hides the explanatory paragraph and commit dates; reloading restores the preference.

The component belongs on this implementation page because its links help the visitor inspect code while reading the project explanation. It explicitly identifies the HW5 foundation repository: it does not pretend those commits describe the current HW6 deployment. A random cat-fact widget would not help with this visitor task.

The shared shell is `src/_includes/layout.njk`; page sources are `src/index.njk`, `about.njk`, `contact.njk`, and `projects.njk`. Project content lives in `src/_data/projects.json`; detail markup lives in `src/project.njk`. `src/scripts/repo-activity.js` defines the element and `activity-controls.js` owns the page-level preference. `theme.js` handles the site theme.

At build time Eleventy creates the seven HTML pages and copies CSS, images, and browser scripts to `_site/`. It does not fetch GitHub commits. In the browser, the custom element upgrades its static fallback, makes an HTTPS GET to GitHub, validates the JSON, and creates commit links without reloading. The compact control changes an observed attribute and saves a boolean preference in localStorage. Network access is required only for fresh activity, not for reading or navigating the portfolio.

### 2. Testing and failure recovery

Verification scope and exact results are in [VERIFICATION.md](VERIFICATION.md). The local browser tests exercise actual rendered pages with controlled response fixtures; the live API is checked separately. The same browser suite can target the deployed URL. Do not interpret fixture data as real commit history.

On success, visitors see commit titles, UTC dates, links to the corresponding GitHub diffs, a last-fetched timestamp, and a persistent status message. `loadActivity()` checks `response.ok`, parses and validates data in `parseCommits()`, and uses `textContent` rather than inserting remote strings as HTML. The URL is constructed from a validated 40-character hexadecimal SHA.

Blocking a request after success leaves the previous commits and fetch time visible. The status explains that the retained data may be outdated, and the button changes to **Try again**. An initial failure shows no invented commits. Restoring the connection and retrying loads new data without a reload. `catch` handles failures; `finally` clears the timeout and restores the button. HTTP failures and malformed responses follow the same recovery path. A 12-second abort bounds slow requests.

With JavaScript disabled, the project explanation, the three generated project pages, navigation, contact link, and the static GitHub history link still work. The custom element's light-DOM fallback and adjacent `noscript` in `src/project.njk` explain how to inspect the history directly. The browser suite also checks keyboard activation of the external control and internal refresh button, saved compact mode after reload, blocked storage, both theme token sets, and a 375px viewport.

### 3. Option B — Fetch and error handling

`fetch()` resolves when an HTTP response arrives, even when its status is 404. A network rejection or abort enters `catch`, but an HTTP error needs an explicit check. In `src/scripts/repo-activity.js`, `if (!response.ok) throw new Error(...)` sends non-2xx responses into the error path before JSON rendering. For a 404 the visitor would see the same explanatory failure status and retry button, while the project and navigation remain readable. The automated suite uses HTTP 403 to cover this branch, alongside network failure and malformed data.

### 4. Option B — A teammate who knows Markdown adds entries

I would replace the JSON array with one Markdown file per project and YAML front matter for `slug`, `title`, `summary`, `status`, `image`, and `alt`. The body would contain the problem, approach, and next steps, so a teammate could write prose without JSON string escaping. The current source remains JSON for this submission.

I would change `eleventy.config.cjs` to collect project Markdown, add a collection data file and shared project layout, and update `src/projects.njk` and the homepage to read the collection. A build-time validator would enforce nonblank required strings, a safe unique slug, an existing local image, and approved status values. Missing fields or duplicate slugs would fail the build with the source filename rather than silently publish an incomplete entry. The layout would continue generating ordinary HTML links and would enable the widget only on explicitly selected entries.

The tradeoff is a more complex content pipeline and a migration of existing JSON content. I would test a valid new Markdown entry, a missing summary, duplicate slugs, a missing image, and punctuation in titles. The valid entry must appear on the index and have a readable direct URL without JavaScript; invalid entries must fail the build with useful errors. Existing URLs and navigation should remain stable.

### 5. Evaluate an AI code review

The supplied prompt and actual review text are preserved in [docs/ai-review.txt](docs/ai-review.txt), together with the shared navigation excerpt from `src/_includes/layout.njk`.

![Readable rendered Codex response](docs/ai-review.png)

This image is a browser screenshot of the preserved response rendered from `docs/ai-review.html`, not a capture of the chat interface. If the instructor requires the original chat interface, replace it with a screenshot of the response in the chat before submission.

The AI identified the shared loop as a maintainability strength and suggested moving the positional navigation array into `src/_data/navigation.json` with named fields. The code supports the strength: there is one navigation definition in the shared layout, reused across all pages. It also supports the readability concern: the inline tuples require a maintainer to remember which value is the label, route, or section key. The AI correctly limited its claim: the excerpt alone does not prove that `root` and `section` are correct on every page. The front matter and generated-link tests supply that evidence.

My proposed decision is to defer the extraction while there are only four fixed links. Another file and schema would add maintenance work without changing current behavior. I would adopt it if navigation gains grouping, metadata, or localization. Before changing it I would rebuild and compare link destinations and `aria-current` on Home, About, Contact, the collection, and every detail page, including under a repository subpath. I would also navigate with Tab and Enter and check the visible focus style. This is an AI-assisted draft evaluation; the student should confirm or revise this decision before submission.

## Deployment and submission

The included Pages workflow builds `_site/` with `npm ci` and uploads it to GitHub Pages. In repository **Settings → Pages**, select **GitHub Actions** as the source. Each push to `main` builds and deploys the same source; the workflow can also run manually. The workflow uses only static output, no backend or secrets. Another static host can run `npm ci && npm run build` and publish `_site/`.

`links.txt` contains exactly four URLs in the required order. Check public access and deployment parity before uploading it to Gradescope. The optional SPA extra credit is not included.

## References

- [Eleventy pagination](https://www.11ty.dev/docs/pagination/)
- [GitHub REST API: list commits](https://docs.github.com/en/rest/commits/commits#list-commits)
- [Original HW5 source](https://github.com/b7tan-cpu/cse134-hw5)
