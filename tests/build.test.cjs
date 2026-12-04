const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const project = path.resolve(__dirname, '..');
const cli = path.join(project, 'node_modules/@11ty/eleventy/cmd.cjs');
function build(cwd) { execFileSync(process.execPath, [cli], { cwd, stdio: 'pipe' }); }
function pages(dir) { return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?pages(path.join(dir,e.name)):e.name.endsWith('.html')?[path.join(dir,e.name)]:[]); }

test('content-only addition generates index and detail; shared edit reaches every page; local links resolve', () => {
    const temp = fs.mkdtempSync(path.join(os.tmpdir(),'hw6-rebuild-'));
    try {
        fs.cpSync(path.join(project,'src'),path.join(temp,'src'),{recursive:true});
        fs.copyFileSync(path.join(project,'eleventy.config.cjs'),path.join(temp,'eleventy.config.cjs'));
        const dataPath = path.join(temp,'src/_data/projects.json');
        const data = JSON.parse(fs.readFileSync(dataPath));
        fs.writeFileSync(dataPath,JSON.stringify(data.slice(0,2)));
        build(temp);
        assert(!fs.existsSync(path.join(temp,'_site/projects/accessible-portfolio/index.html')));
        fs.writeFileSync(dataPath,JSON.stringify(data));
        build(temp);
        const output = path.join(temp,'_site');
        const detail = fs.readFileSync(path.join(output,'projects/accessible-portfolio/index.html'),'utf8');
        const index = fs.readFileSync(path.join(output,'projects/index.html'),'utf8');
        assert(detail.includes('Accessible Portfolio'));
        assert(index.includes('href="accessible-portfolio/"'));
        const layoutPath = path.join(temp,'src/_includes/layout.njk');
        fs.writeFileSync(layoutPath,fs.readFileSync(layoutPath,'utf8').replace('Built with care for the web.','Shared layout verification marker.'));
        build(temp);
        const all = pages(output);
        assert.equal(all.length,7);
        for(const file of all) {
            const html = fs.readFileSync(file,'utf8');
            assert(html.includes('Shared layout verification marker.'),file);
            for(const [,target] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
                if (/^(?:https?:|mailto:|#)/.test(target)) continue;
                const local = path.resolve(path.dirname(file),target.split('#')[0]);
                assert(fs.existsSync(local),`${file}: ${target}`);
            }
        }
    } finally { fs.rmSync(temp,{recursive:true,force:true}); }
});
