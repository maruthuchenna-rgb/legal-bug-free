const fs = require('fs');
const path = require('path');

const base = String.raw`C:\Users\Sureshkumar\OneDrive\Desktop\legal`;
const lines = fs.readFileSync(path.join(base, 'index.html'), 'utf8').split(/\r?\n/);

const bodyStart = lines.findIndex(l => l.trim() === '<body>');
const bodyEnd = lines.findIndex(l => l.trim() === '</body>');
const footerStart = lines.findIndex(l => l.includes('<footer class="site-footer"'));
const pageWrapperEnd = lines.findIndex(l => l.includes('</div><!-- end pageWrapper -->'));

const navLines = lines.slice(14, 52);
const footerLines = lines.slice(footerStart, bodyEnd);

const pageStarts = {};
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/<div id="page-([^"]+)" class="page d-none">/);
  if (m) pageStarts[m[1]] = i;
}

const ordered = ['about','practice','attorneys','blog','contact','login','signup','dashboard-client','dashboard-attorney','dashboard-admin'];

const header = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Kanun – Legal Services</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" />
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="style.css" />
</head>
<body>
`;

const footer = `
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="app.js"></script>
</body>
</html>
`;

for (let idx = 0; idx < ordered.length; idx++) {
  const id = ordered[idx];
  const start = pageStarts[id];
  if (start === undefined) {
    console.log(`Skipping ${id}: start not found`);
    continue;
  }
  let end = pageWrapperEnd;
  if (idx + 1 < ordered.length) {
    const nextStart = pageStarts[ordered[idx + 1]];
    if (nextStart !== undefined && nextStart < end) end = nextStart;
  }
  let content = lines.slice(start + 1, end - 1);
  
  content = content.map(l => {
    let line = l;
    line = line.replace(/href="#" onclick="showPage\('home'\)"/g, 'href="index.html"');
    line = line.replace(/href="#" onclick="showPage\('about'\)"/g, 'href="about.html"');
    line = line.replace(/href="#" onclick="showPage\('practice'\)"/g, 'href="practice.html"');
    line = line.replace(/href="#" onclick="showPage\('attorneys'\)"/g, 'href="attorneys.html"');
    line = line.replace(/href="#" onclick="showPage\('blog'\)"/g, 'href="blog.html"');
    line = line.replace(/href="#" onclick="showPage\('contact'\)"/g, 'href="contact.html"');
    line = line.replace(/href="#" onclick="showPage\('login'\)"/g, 'href="login.html"');
    line = line.replace(/href="#" onclick="showPage\('signup'\)"/g, 'href="signup.html"');
    line = line.replace(/href="#" onclick="showPage\('dashboard'\)"/g, 'href="dashboard-client.html"');
    line = line.replace(/onclick="showPage\('[^']+'\)"/g, '');
    line = line.replace(/href="404\.html"/g, 'href="404.html"');
    return line;
  });
  
  const pageNav = navLines.map(l => {
    let line = l;
    line = line.replace(/href="#" onclick="showPage\('home'\)"/g, 'href="index.html"');
    line = line.replace(/href="#" onclick="showPage\('about'\)"/g, 'href="about.html"');
    line = line.replace(/href="#" onclick="showPage\('practice'\)"/g, 'href="practice.html"');
    line = line.replace(/href="#" onclick="showPage\('attorneys'\)"/g, 'href="attorneys.html"');
    line = line.replace(/href="#" onclick="showPage\('blog'\)"/g, 'href="blog.html"');
    line = line.replace(/href="#" onclick="showPage\('contact'\)"/g, 'href="contact.html"');
    line = line.replace(/href="#" onclick="showPage\('login'\)"/g, 'href="login.html"');
    line = line.replace(/href="#" onclick="showPage\('signup'\)"/g, 'href="signup.html"');
    line = line.replace(/href="#" onclick="showPage\('dashboard'\)"/g, 'href="dashboard-client.html"');
    line = line.replace(/onclick="showPage\('[^']+'\)"/g, '');
    line = line.replace(/href="404\.html"/g, 'href="404.html"');
    return line;
  });
  
  let out;
  if (id === 'login' || id === 'signup' || id.startsWith('dashboard-')) {
    out = [header, '<div id="pageWrapper">', ...content, '</div>', footer].join('\n');
  } else {
    out = [header, ...pageNav, '<div id="pageWrapper">', ...content, '</div>', ...footerLines, footer].join('\n');
  }
  fs.writeFileSync(path.join(base, `${id}.html`), out, 'utf8');
  console.log(`Wrote ${id}.html`);
}
