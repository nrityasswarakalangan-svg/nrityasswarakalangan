// File paths + tiny JSON/file helpers shared by the public API and the admin API.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const MEDIA_DIR = path.join(ROOT, 'media');
const GALLERY_DIR = path.join(MEDIA_DIR, 'gallery');
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(GALLERY_DIR, { recursive: true });

const files = {
  classes: path.join(DATA_DIR, 'classes.json'),
  events: path.join(DATA_DIR, 'events.json'),
  contacts: path.join(DATA_DIR, 'contacts.json')
};

// Read on every call so edits to the .json files show up without a restart.
function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    return fallback;
  }
}

// Write to a temp file, then rename: never leaves a half-written file.
function writeJson(file, data) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file);
}

const IMG_EXT = /\.(jpe?g|png|webp|avif|gif)$/i;

function listGallery() {
  let names = [];
  try {
    names = fs.readdirSync(GALLERY_DIR);
  } catch (e) {
    names = [];
  }
  return names
    .filter((f) => IMG_EXT.test(f))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((name, i) => ({ id: i + 1, name, url: `/media/gallery/${encodeURIComponent(name)}` }));
}

module.exports = { DATA_DIR, MEDIA_DIR, GALLERY_DIR, files, readJson, writeJson, IMG_EXT, listGallery };
