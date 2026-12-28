// Runs photo.js on files, for photos Claude makes from the chat. Needs Playwright and models/.
//   node touchup.js crop  <photo> <out.jpg>
//   node touchup.js blend <photo> <closeup> <out.jpg> [your own face photo]
// FACE_API can name a local copy of face-api.js; otherwise it comes from the CDN.
const {chromium} = require('playwright'), fs = require('fs'), http = require('http');
const [,, mode, photo, second, third, own] = process.argv, blend = mode === 'blend';
const files = {'/photo': photo, '/closeup': blend && second, '/own': own}, out = blend ? third : second;
if (!['crop', 'blend'].includes(mode) || !out) { console.error('Usage: see the top of touchup.js'); process.exit(1); }

const server = http.createServer((q, r) => {
  if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<script src="photo.js"></script>'); }
  fs.readFile(files[q.url] || __dirname + q.url, (e, d) => { r.statusCode = e ? 404 : 200; r.end(d); });
}).listen(0, '127.0.0.1', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    if (process.env.FACE_API) await page.route('**/face-api.js', r => r.fulfill({path: process.env.FACE_API, contentType: 'text/javascript'}));
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    const {data, ...info} = await page.evaluate(async ([blend, own]) => {
      const image = async u => createImageBitmap(await (await fetch(u)).blob());
      const text = async b => { const s = new Uint8Array(await b.arrayBuffer()); let t = ''; for (let i = 0; i < s.length; i += 8192) t += String.fromCharCode(...s.subarray(i, i + 8192)); return btoa(t); };
      await Photo.loadFaces();
      const img = await image('/photo'), face = await Photo.face(img);
      if (!face) throw new Error('No clear face in this photo');
      const box = Photo.headBox(face, img.width, img.height);
      if (!blend) return {box, data: await text(await Photo.crop(img, box, 5e6))};
      const c = Photo.enlarge(img), fit = await Photo.blend(c, await image('/closeup'), box, face, c.width / img.width);
      const mine = own && await Photo.print(await image('/own')), now = mine && await Photo.print(c);
      return {fit, match: now ? +Photo.distance(mine, now).toFixed(3) : null, data: await text(await Photo.finish(c))};
    }, [blend, !!own]);
    fs.writeFileSync(out, Buffer.from(data, 'base64'));
    console.log(JSON.stringify(info));
  } catch (e) { console.error(e.message); process.exitCode = 1; }
  await browser.close(); server.close();
});
