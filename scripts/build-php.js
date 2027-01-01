// Copies the React build (client/dist) into public_html, WITHOUT touching api/, media/ or .htaccess.
// Run:  npm run build:php
const fs = require('fs')
const path = require('path')

const root = path.join(__dirname, '..')
const dist = path.join(root, 'client', 'dist')
const site = path.join(root, 'public_html')

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('client/dist/index.html not found. Run "npm --prefix client run build" first.')
  process.exit(1)
}

// public_html/assets and public_html/index.html are 100% build output, so they are replaced completely
fs.rmSync(path.join(site, 'assets'), { recursive: true, force: true })
fs.rmSync(path.join(site, 'index.html'), { force: true })

for (const entry of fs.readdirSync(dist)) {
  fs.cpSync(path.join(dist, entry), path.join(site, entry), { recursive: true })
}
console.log('Done. Upload everything inside public_html/ to your hosting (see HOSTING-GODADDY.md).')
