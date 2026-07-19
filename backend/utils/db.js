const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');

// simple in-process write queue per file to avoid race conditions
const writeQueues = {};

function filePath(name) {
  return path.join(DATA_DIR, `${name}.json`);
}

function readData(name) {
  const fp = filePath(name);
  if (!fs.existsSync(fp)) {
    fs.writeFileSync(fp, '[]', 'utf-8');
    return [];
  }
  const raw = fs.readFileSync(fp, 'utf-8');
  try {
    return raw.trim() === '' ? [] : JSON.parse(raw);
  } catch (err) {
    console.error(`Failed to parse ${name}.json:`, err.message);
    return [];
  }
}

function writeData(name, data) {
  const fp = filePath(name);
  const tmpPath = `${fp}.tmp`;
  // write to a temp file then rename -> avoids corrupting the json on crash
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, fp);
  return data;
}

// queued write to prevent concurrent writes from clobbering each other
function updateData(name, updaterFn) {
  if (!writeQueues[name]) writeQueues[name] = Promise.resolve();
  writeQueues[name] = writeQueues[name].then(() => {
    const current = readData(name);
    const updated = updaterFn(current);
    writeData(name, updated);
    return updated;
  });
  return writeQueues[name];
}

module.exports = { readData, writeData, updateData };
