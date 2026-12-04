'use strict';

class RepoActivity extends HTMLElement {
    static observedAttributes = ['compact'];
    static endpoint = 'https://api.github.com/repos/b7tan-cpu/cse134-hw5/commits?per_page=3';

    connectedCallback() {
        if (this.shadowRoot) return;
        const root = this.attachShadow({ mode: 'open' });
        // All interpolated network data is assigned with textContent below.
        root.innerHTML = `<style>
            :host { display:block; color:var(--activity-text,#352c26); }
            .panel { padding:1.25rem; border:1px solid var(--activity-line,#dccdbb); border-radius:.75rem; background:var(--activity-bg,#faf6ef); }
            p { margin:0 0 1rem; } ul { padding-left:1.5rem; } li { margin-block:1rem; }
            a { color:inherit; text-underline-offset:.2em; overflow-wrap:anywhere; }
            time, .status { color:var(--activity-muted,#6b5c50); font-size:.9rem; }
            button { padding:.7rem 1rem; font:inherit; background:var(--activity-text,#352c26); color:var(--activity-bg,#faf6ef); border:1px solid currentColor; border-radius:.25rem; cursor:pointer; }
            button:disabled { opacity:.65; cursor:wait; }
            :focus-visible { outline:3px solid var(--activity-focus,#87502e); outline-offset:4px; }
            [hidden] { display:none; }
            .status { margin-top:1rem; margin-bottom:0; }
        </style><div class="panel"><p class="description">Latest commits in the portfolio’s HW5 foundation. Open a commit to review its diff.</p><ul aria-label="Recent commits"></ul><p class="checked" hidden></p><button type="button">Refresh activity</button><p class="status" role="status" aria-live="polite">Ready to load activity.</p><p><a href="https://github.com/b7tan-cpu/cse134-hw5/commits">View full history on GitHub</a></p></div>`;
        this.list = root.querySelector('ul');
        this.button = root.querySelector('button');
        this.status = root.querySelector('.status');
        this.checked = root.querySelector('.checked');
        this.button.addEventListener('click', () => this.loadActivity());
        this.updateMode();
        this.loadActivity();
    }

    disconnectedCallback() { this.controller?.abort(); }

    attributeChangedCallback() { this.updateMode(); }

    updateMode() {
        if (!this.shadowRoot) return;
        this.shadowRoot.querySelector('.description').hidden = this.hasAttribute('compact');
        for (const time of this.shadowRoot.querySelectorAll('time')) time.hidden = this.hasAttribute('compact');
    }

    // Validate the whole response before replacing previously successful content.
    parseCommits(data) {
        if (!Array.isArray(data) || data.length === 0) throw new Error('No commits returned');
        return data.slice(0, 3).map(item => {
            if (typeof item.sha !== 'string' || !/^[a-f0-9]{40}$/.test(item.sha) ||
                typeof item.commit?.message !== 'string' || !item.commit.message.trim() || item.commit.message.length > 10000 ||
                typeof item.commit?.committer?.date !== 'string' || !Number.isFinite(Date.parse(item.commit.committer.date))) {
                throw new Error('Unexpected commit data');
            }
            return { sha: item.sha, title: item.commit.message.split('\n')[0], date: item.commit.committer.date };
        });
    }

    async loadActivity() {
        if (this.button.disabled) return;
        this.controller = new AbortController();
        const timer = setTimeout(() => this.controller.abort(), 12000);
        this.button.disabled = true;
        this.list.setAttribute('aria-busy', 'true');
        this.status.textContent = 'Loading recent GitHub activity…';
        try {
            const response = await fetch(RepoActivity.endpoint, {
                headers: { Accept: 'application/vnd.github+json' }, signal: this.controller.signal
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const commits = this.parseCommits(await response.json());
            const fragment = document.createDocumentFragment();
            for (const commit of commits) {
                const li = document.createElement('li');
                const link = document.createElement('a');
                // Construct the destination from a validated SHA, never an API-supplied URL.
                link.href = `https://github.com/b7tan-cpu/cse134-hw5/commit/${commit.sha}`;
                link.textContent = commit.title;
                const time = document.createElement('time');
                time.dateTime = commit.date;
                time.textContent = ` · ${new Date(commit.date).toLocaleDateString('en-US', { timeZone: 'UTC' })} (UTC)`;
                li.append(link, time);
                fragment.append(li);
            }
            this.list.replaceChildren(fragment);
            this.checked.hidden = false;
            this.checked.textContent = `Last fetched: ${new Date().toLocaleString()}.`;
            this.updateMode();
            this.status.textContent = `Loaded ${commits.length} recent commits from GitHub.`;
            this.button.textContent = 'Refresh activity';
        } catch {
            this.status.textContent = this.list.children.length
                ? 'Could not refresh GitHub activity. Previously fetched commits remain below their fetch time; they may be outdated. Try again or open GitHub.'
                : 'Could not load GitHub activity. The connection may be unavailable or GitHub may have limited requests. Try again or open GitHub.';
            this.button.textContent = 'Try again';
        } finally {
            clearTimeout(timer);
            this.button.disabled = false;
            this.list.setAttribute('aria-busy', 'false');
        }
    }
}
customElements.define('repo-activity', RepoActivity);
