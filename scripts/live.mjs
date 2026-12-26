// Fetches the latest things I did in public, draws each as a notification in assets/live/, and puts them into README.md
// between the "live" marks, each with its link. .github/workflows/live.yml runs it every morning.
//
// usage: GITHUB_TOKEN=… node scripts/live.mjs      (locally: GITHUB_TOKEN=$(gh auth token) node scripts/live.mjs)
// Any token will do: it only reads what is public.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const LOGIN = 'SOUMEN-PAL', FEED = 'https://medium.com/feed/@soumenpal3241';
const at = (path) => new URL(`../${path}`, import.meta.url);
const letters = JSON.parse(await readFile(at('scripts/letters.json'), 'utf8'));

/* What happened */

async function github() {
    const query = `{
      user(login: "${LOGIN}") {
        repositories(first: 6, privacy: PUBLIC, isFork: false, ownerAffiliations: OWNER, orderBy: { field: PUSHED_AT, direction: DESC }) {
          nodes { name defaultBranchRef { target { ... on Commit { history(first: 20) { nodes { messageHeadline committedDate url parents { totalCount } } } } } } }
        }
      }
      search(type: ISSUE, first: 10, query: "author:${LOGIN} is:pr is:public -user:${LOGIN} sort:created-desc") {
        nodes { ... on PullRequest { title url state createdAt mergedAt number repository { name owner { login } } } }
      }
    }`;
    const answer = await fetch('https://api.github.com/graphql', {
        method: 'POST', headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'user-agent': 'readme' }, body: JSON.stringify({ query }),
    });
    const { data, errors } = await answer.json();
    if (!data?.user) throw new Error(`GitHub said ${answer.status} ${JSON.stringify(errors ?? '')}`);
    const commits = data.user.repositories.nodes
        .filter((repo) => repo.name.toLowerCase() !== LOGIN.toLowerCase())
        .map((repo) => {
            const commit = repo.defaultBranchRef?.target.history.nodes.find((c) => c.parents.totalCount < 2);
            return commit && { kind: 'commit', title: `Pushed to ${repo.name}`, body: plain(commit.messageHeadline), when: commit.committedDate, url: commit.url };
        });
    const pulls = data.search.nodes.filter((pull) => pull.state !== 'CLOSED').map((pull) => ({
        kind: 'pull', title: `PR ${pull.state.toLowerCase()} at ${pull.repository.owner.login}`, body: `${pull.title} (#${pull.number})`, when: pull.mergedAt ?? pull.createdAt, url: pull.url,
    }));
    return { commits: commits.filter(Boolean), pulls };
}

/** "(feat) Add …" and "feat: Add …" both say "Add …". */
const plain = (headline) => headline.replace(/^\(?(feat|fix|chore|docs|refactor|perf|test|style|build|ci)\)?(\([^)]*\))?!?:?\s+/i, '');

async function medium() {
    const answer = await fetch(FEED, { headers: { 'user-agent': 'Mozilla/5.0 (readme)' } });
    if (!answer.ok) throw new Error(`Medium said ${answer.status}`);
    return [...(await answer.text()).matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
        const get = (tag) => item.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`))?.[1].trim() ?? '';
        return { kind: 'article', title: 'New on Medium', body: decode(get('title')), when: new Date(get('pubDate')).toISOString(), url: get('link').split('?')[0] };
    }).filter((article) => article.url.startsWith('https://medium.com/'));
}

const decode = (text) => text.replace(/&(amp|lt|gt|quot|#39|apos|nbsp);/g, (all, name) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: ' ' })[name]);
const escape = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* How it looks */

const INK = '#17181C', WHITE = '#FFFFFF', PERSIMMON = '#FF5A36';
const COLOURS = [['#BFE0FF', '#8DBCE6'], ['#FFC42E', '#D89A0C'], ['#FFB5CC', '#E588A6'], ['#CDBDFF', '#A08BE0']];
const ICONS = {
    // Pip, who looks around.
    commit: `<rect width="52" height="52" rx="15" fill="${INK}"/><circle cx="26" cy="26" r="15.5" fill="${PERSIMMON}"/><g class="eyes" fill="${INK}"><ellipse cx="21" cy="23.500" rx="2.600" ry="4.400"/><ellipse cx="31" cy="23.500" rx="2.600" ry="4.400"/></g>`,
    pull: `<rect width="52" height="52" rx="15" fill="#2FA36B"/><g fill="none" stroke="${WHITE}" stroke-width="4" stroke-linecap="round"><path d="M18 20v13M34 33v-6q0-6-6-6h-2"/></g><g fill="${WHITE}"><circle cx="18" cy="16" r="4.500"/><circle cx="18" cy="36" r="4.500"/><circle cx="34" cy="36" r="4.500"/></g>`,
    article: `<rect width="52" height="52" rx="15" fill="#2347F5"/><g transform="rotate(45 26 26)"><path d="M21.500 13h9v20l-4.500 7-4.500-7z" fill="#FFC42E"/><path d="M21.500 13h9v4h-9z" fill="#FF5A36"/><path d="M24.200 37.200l1.800 2.800 1.800-2.800z" fill="${INK}"/></g>`,
};

const wide = (text, face, size) => [...text].reduce((sum, c) => sum + (letters[face][c]?.[0] ?? 0), 0) * size / 1000;
function words(text, face, size, x, y, colour = INK) {
    let to = 0;
    const out = [...text].filter((c) => letters[face][c]).map((c) => { const [w, d] = letters[face][c]; const glyph = d ? `<path transform="translate(${to})" d="${d}"/>` : ''; to += w; return glyph; });
    return `<g fill="${colour}" transform="translate(${x} ${y}) scale(${size / 1000})">${out.join('')}</g>`;
}
/** At most two lines, the second cut short with an ellipsis. */
function lines(text, face, size, room) {
    const all = [''];
    for (const word of text.split(/\s+/)) {
        const longer = all.at(-1) ? `${all.at(-1)} ${word}` : word;
        if (wide(longer, face, size) <= room || !all.at(-1)) all[all.length - 1] = longer; else all.push(word);
    }
    const kept = all.slice(0, 2);
    if (all.length > 2) { while (wide(`${kept[1]}…`, face, size) > room && kept[1].includes(' ')) kept[1] = kept[1].replace(/ \S*$/, ''); kept[1] = `${kept[1].replace(/\s*\([^)]*$/, '').replace(/[\s,;:.–-]+$/, '')}…`; }
    return kept;
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function date(when) {
    const day = new Date(when), month = MONTHS[day.getUTCMonth()];
    return day.getUTCFullYear() === new Date().getUTCFullYear() ? `${day.getUTCDate()} ${month}` : `${month} ${day.getUTCFullYear()}`;
}

function card({ kind, title, body, when }, i) {
    const [ground, edge] = COLOURS[i], day = date(when), told = lines(body, 'text', 15.5, 314);
    const top = told.length > 1 ? 34 : 43;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="423" height="108" viewBox="0 0 423 108"><title>${escape(`${title}: ${body}`)}</title>
<style>
.in{animation:in .7s ${(0.25 + i * 0.35).toFixed(2)}s cubic-bezier(.2,1.5,.4,1) backwards}
.buzz{transform-origin:211px 52px;animation:buzz 11s ${(3 + i * 2.4).toFixed(1)}s infinite}
.eyes{animation:look 7s infinite}
@keyframes in{from{transform:translateY(-120px)}}
@keyframes buzz{0%,5%,100%{transform:none}1%{transform:rotate(.9deg)}2%{transform:rotate(-.9deg)}3%{transform:rotate(.7deg)}4%{transform:rotate(-.5deg)}}
@keyframes look{0%,30%,100%{transform:none}34%,52%{transform:translateX(4px)}56%,74%{transform:translateX(-4px)}78%{transform:none}}
@media (prefers-reduced-motion:reduce){.in,.buzz,.eyes{animation:none}}
</style>
<g class="in"><g class="buzz"><rect x="4" y="8" width="415" height="97" rx="20" fill="${edge}"/><rect x="4" y="3" width="415" height="97" rx="20" fill="${ground}"/>
<g transform="translate(20 25)">${ICONS[kind]}</g>
${words(title, 'bold', 17, 88, top)}
${words(day, 'text', 13, (402 - wide(day, 'text', 13)).toFixed(1), top)}
${told.map((line, n) => words(line, 'text', 15.5, 88, top + 23 + n * 20)).join('\n')}
</g></g></svg>
`;
}

/* Putting it there */

const { commits, pulls } = await github();
// Medium turns some servers away. Then the article that is already there stays.
const articles = await medium().catch((e) => { console.warn(`No articles: ${e.message}`); return null; });
const kept = 'scripts/live.json';
const before = JSON.parse(await readFile(at(kept), 'utf8').catch(() => '[]'));
const article = articles?.[0] ?? before.find((n) => n.kind === 'article');
const news = [commits[0], pulls[0], article, commits[1], pulls[1], commits[2]].filter(Boolean).slice(0, 4);
if (news.length < 4) throw new Error('Too little to show, so the README stays as it is.');

await mkdir(at('assets/live/'), { recursive: true });
await Promise.all(news.map((n, i) => writeFile(at(`assets/live/${i + 1}.svg`), card(n, i))));
await writeFile(at(kept), `${JSON.stringify(news, null, 2)}\n`);
// No space between the pictures: two of them are exactly as wide as a README on a profile.
const html = news.map((n, i) => `<a\n  href="${escape(n.url)}"><img src="assets/live/${i + 1}.svg" alt="${escape(`${n.title}, ${date(n.when)}: ${n.body}`)}"></a>`).join('');
const readme = await readFile(at('README.md'), 'utf8');
const next = readme.replace(/(<!-- live:start[^>]*-->\n)[\s\S]*?(<!-- live:end -->)/, (all, start, end) => `${start}<p align="center">${html}</p>\n${end}`);
if (!next.includes(html)) throw new Error('README.md has no "live" marks.');
await writeFile(at('README.md'), next);
console.log(news.map((n) => `${date(n.when)}  ${n.title}: ${n.body}`).join('\n'));
