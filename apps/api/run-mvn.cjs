const { spawnSync } = require('child_process');
const fs = require('fs');

const args = process.argv.slice(2);
const isWin = process.platform === 'win32';

function findMvn() {
  if (!isWin) return 'mvn';
  const winDefault = 'C:\\Program Files\\Maven\\apache-maven-3.9.15-bin\\apache-maven-3.9.15\\bin\\mvn.cmd';
  if (fs.existsSync(winDefault)) return `"${winDefault}"`;
  return 'mvn.cmd';
}

const mvnBin = findMvn();
const res = spawnSync(mvnBin, args, {
  stdio: 'inherit',
  shell: isWin
});

process.exit(res.status ?? 1);
