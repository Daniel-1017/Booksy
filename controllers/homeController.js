import { fileURLToPath } from 'node:url';

// Ensures serverless bundlers (e.g. Vercel NFT) include views/index.ejs
fileURLToPath(new URL('../views/index.ejs', import.meta.url));

export function renderHomePage(_req, res) {
    res.render('index', { title: 'Booksy – Programări' });
}
