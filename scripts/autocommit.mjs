#!/usr/bin/env node
/**
 * Автокоммит: следит за файлами проекта и после каждого сохранения
 * делает `git add -A`, коммит и пуш в GitHub.
 *
 * Запуск:  node scripts/autocommit.mjs
 * Пауза между сохранением и коммитом задаётся DEBOUNCE_MS.
 */
import { watch } from 'node:fs';
import { execFile } from 'node:child_process';
import path from 'node:path';

const DEBOUNCE_MS = 4000;
const cwd = path.resolve(import.meta.dirname, '..');
const IGNORED = /(^|\/)(\.git|node_modules|\.DS_Store|\.idea|\.vscode)(\/|$)/;

let timer = null;
let running = false;
let pending = false;

function git(args) {
  return new Promise((resolve) => {
    execFile('git', args, { cwd }, (err, stdout, stderr) =>
      resolve({ ok: !err, stdout, stderr }),
    );
  });
}

async function flush() {
  if (running) {
    pending = true;
    return;
  }
  running = true;
  try {
    const status = await git(['status', '--porcelain']);
    if (!status.stdout.trim()) return;

    await git(['add', '-A']);
    const message = `auto: ${new Date().toLocaleString('ru-RU', { hour12: false })}`;
    const commit = await git(['commit', '-m', message]);
    console.log(commit.ok ? `commit: ${message}` : `commit failed: ${commit.stderr}`);

    // Подтягиваем изменения с GitHub (если правили откуда-то ещё), затем пушим.
    const pull = await git(['pull', '--rebase', '--autostash', '--quiet']);
    if (!pull.ok) console.error(`pull failed: ${pull.stderr}`);

    const push = await git(['push', '--quiet']);
    if (push.ok) console.log('push: ok');
    else console.error(`push failed: ${push.stderr}`);
  } catch (err) {
    console.error(err);
  } finally {
    running = false;
    if (pending) {
      pending = false;
      schedule();
    }
  }
}

function schedule() {
  clearTimeout(timer);
  timer = setTimeout(flush, DEBOUNCE_MS);
}

watch(cwd, { recursive: true }, (event, filename) => {
  if (!filename || IGNORED.test(filename)) return;
  schedule();
});

console.log(`autocommit: watching ${cwd} (debounce ${DEBOUNCE_MS} ms)`);
