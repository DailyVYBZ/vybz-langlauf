#!/usr/bin/env node
'use strict';

const fs = require('node:fs');

function count(text) {
  return [
    text.split('\n').length - 1,
    text.split(/\s+/).filter(Boolean).length,
    [...text].length,
  ];
}

const OPTIONS = 'lwc'; // same order as the counts

const files = [];
const chosen = new Set();

for (const arg of process.argv.slice(2)) {
  if (arg.length < 2 || !arg.startsWith('-')) {
    files.push(arg);
    continue;
  }
  for (const letter of arg.slice(1)) {
    if (!OPTIONS.includes(letter)) {
      console.error(`wordcount: unknown option -${letter}`);
      process.exit(1);
    }
    chosen.add(letter);
  }
}

function print(counts, ...name) {
  const shown = counts.filter((_, i) => chosen.size === 0 || chosen.has(OPTIONS[i]));
  console.log([...shown, ...name].join(' '));
}

const total = [0, 0, 0];

for (const file of files) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    console.error(`wordcount: ${file}: no such file`);
    process.exitCode = 1;
    continue;
  }
  const counts = count(text);
  counts.forEach((n, i) => { total[i] += n; });
  print(counts, file);
}

if (files.length > 1) print(total, 'total');

if (files.length === 0) {
  const chunks = [];
  process.stdin.on('data', (chunk) => chunks.push(chunk));
  process.stdin.on('end', () => {
    print(count(Buffer.concat(chunks).toString('utf8')));
  });
}
