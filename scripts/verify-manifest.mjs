#!/usr/bin/env node
/**
 * 校验 MANIFEST.sha256 与当前工作树。清单按 LF 行尾计算；
 * .gitattributes 已固定文本文件 eol=lf，避免 Windows 自动换行导致假失配。
 */
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = path.join(root, 'MANIFEST.sha256');
if (!existsSync(manifestPath)) {
  console.error('MANIFEST.sha256 not found');
  process.exit(1);
}
const lines = readFileSync(manifestPath, 'utf8').split(/\r?\n/).filter(Boolean);
let matched = 0;
let bad = 0;
for (const line of lines) {
  const m = line.match(/^([0-9a-f]{64})  (.+)$/);
  if (!m) {
    console.error('unparseable manifest line:', line);
    bad++;
    continue;
  }
  const file = path.join(root, m[2]);
  if (!existsSync(file)) {
    console.error('MISSING', m[2]);
    bad++;
    continue;
  }
  const actual = crypto.createHash('sha256').update(readFileSync(file)).digest('hex');
  if (actual !== m[1]) {
    console.error('CHANGED', m[2]);
    bad++;
    continue;
  }
  matched++;
}
console.log(`manifest: ${matched}/${lines.length} files matched, ${bad} mismatch(es)`);
process.exitCode = bad ? 1 : 0;
