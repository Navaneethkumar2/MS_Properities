import { spawn, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import net from 'node:net';

const root = resolve(import.meta.dirname, '..');
const configPath = resolve(root, 'designer.config.json');

function stop(message) {
  console.error(`\nDesigner setup stopped: ${message}\n`);
  process.exit(1);
}

function invokeNpm(args, options = {}, asyncSpawn = false) {
  const launcher = asyncSpawn ? spawn : spawnSync;
  if (process.env.npm_execpath) {
    return launcher(process.execPath, [process.env.npm_execpath, ...args], { cwd: root, stdio: 'inherit', ...options });
  }
  if (process.platform === 'win32') {
    return launcher('cmd.exe', ['/d', '/s', '/c', 'npm', ...args], { cwd: root, stdio: 'inherit', ...options });
  }
  return launcher('npm', args, { cwd: root, stdio: 'inherit', ...options });
}

function runNpm(args, options = {}) {
  const result = invokeNpm(args, options, false);
  if (result.error || result.status !== 0) stop(`npm ${args.join(' ')} failed. ${result.error?.message || 'See the error above.'}`);
}

function requireCommand(command, installHelp) {
  const result = spawnSync(command, ['-V'], { stdio: 'ignore' });
  if (result.error || result.status !== 0) stop(`${command} is not installed. ${installHelp}`);
}

function checkPortFree(port) {
  return new Promise((resolveFree) => {
    const server = net.createServer();
    server.once('error', () => resolveFree(false));
    server.once('listening', () => server.close(() => resolveFree(true)));
    server.listen(port, '127.0.0.1');
  });
}

function waitForPort(port, timeoutMs = 120_000) {
  const started = Date.now();
  return new Promise((resolveReady, reject) => {
    const attempt = () => {
      const socket = net.createConnection({ host: '127.0.0.1', port });
      socket.once('connect', () => { socket.destroy(); resolveReady(); });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() - started >= timeoutMs) reject(new Error('The SSH database tunnel did not become ready in time.'));
        else setTimeout(attempt, 250);
      });
    };
    attempt();
  });
}

const nodeMajor = Number(process.versions.node.split('.')[0]);
if (nodeMajor < 24) stop(`Node.js 24 or newer is required. Installed version: ${process.versions.node}.`);
requireCommand('ssh', 'Enable/install the OpenSSH client, then try again.');

if (!existsSync(configPath)) {
  stop('designer.config.json is missing. Ask the project owner for this private file and place it beside package.json.');
}

let config;
try {
  config = JSON.parse(readFileSync(configPath, 'utf8'));
} catch (error) {
  stop(`designer.config.json is invalid JSON: ${error.message}`);
}

const required = ['sshHost', 'sshUser', 'databaseHost', 'databasePort', 'localDatabasePort', 'databaseUrl'];
for (const key of required) if (!config[key]) stop(`designer.config.json is missing ${key}.`);
for (const key of ['sshPort', 'databasePort', 'localDatabasePort']) {
  if (config[key] !== undefined && (!Number.isInteger(config[key]) || config[key] < 1 || config[key] > 65535)) stop(`${key} must be a valid port number.`);
}

let databaseUrl;
try {
  databaseUrl = new URL(config.databaseUrl);
} catch {
  stop('databaseUrl must be a valid PostgreSQL connection URL. URL-encode special characters in the password.');
}
if (!['postgresql:', 'postgres:'].includes(databaseUrl.protocol)) stop('databaseUrl must use the postgresql:// protocol.');
if (!['127.0.0.1', 'localhost'].includes(databaseUrl.hostname) || Number(databaseUrl.port || 5432) !== config.localDatabasePort) {
  stop(`databaseUrl must connect through the tunnel at 127.0.0.1:${config.localDatabasePort}.`);
}

try { chmodSync(configPath, 0o600); } catch { /* Windows permissions are managed by the OS. */ }

const childEnv = { ...process.env, DATABASE_URL: config.databaseUrl };
if (!existsSync(resolve(root, 'node_modules', 'next', 'package.json'))) {
  console.log('\nInstalling project dependencies (first run only)...');
  runNpm(['ci'], { env: childEnv });
}

const schemaPath = resolve(root, 'prisma', 'schema.prisma');
const clientEntry = resolve(root, 'generated', 'client', 'index.js');
const winEngine = resolve(root, 'generated', 'client', 'query_engine-windows.dll.node');
const hasGeneratedClient = existsSync(clientEntry) && (process.platform !== 'win32' || existsSync(winEngine));
const clientUpToDate = hasGeneratedClient && statSync(clientEntry).mtimeMs >= statSync(schemaPath).mtimeMs;

if (!clientUpToDate) {
  console.log('\nGenerating the database client...');
  runNpm(['run', 'db:generate'], { env: childEnv });
}

const forward = `127.0.0.1:${config.localDatabasePort}:${config.databaseHost}:${config.databasePort}`;
const sshArgs = [
  '-N',
  '-o', 'ExitOnForwardFailure=yes',
  '-o', 'ServerAliveInterval=30',
  '-o', 'StrictHostKeyChecking=accept-new',
  '-p', String(config.sshPort || 22),
  '-L', forward,
];
if (config.identityFile) {
  const identityFile = resolve(root, config.identityFile);
  if (!existsSync(identityFile)) stop(`The SSH key file is missing: ${config.identityFile}`);
  try { chmodSync(identityFile, 0o600); } catch { /* Windows permissions are managed by the OS. */ }
  sshArgs.push('-i', identityFile);
}
sshArgs.push(`${config.sshUser}@${config.sshHost}`);

if (!await checkPortFree(3001)) {
  const hint = process.platform === 'win32'
    ? 'Run: Get-NetTCPConnection -LocalPort 3001 | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }'
    : 'Stop the process listening on port 3001 (e.g. lsof -ti:3001 | xargs kill)';
  stop(`Port 3001 is already in use by an existing server. ${hint}, then re-run npm run designer.`);
}
if (!await checkPortFree(config.localDatabasePort)) {
  stop(`Port ${config.localDatabasePort} is already in use by an existing SSH tunnel. Close the other tunnel and re-run npm run designer.`);
}

console.log('\nOpening the secure production database tunnel...');
console.log('Enter the SSH password when prompted (typing is hidden).');
const tunnel = spawn('ssh', sshArgs, { cwd: root, stdio: 'inherit' });
let app = null;
let closing = false;
const cleanup = () => {
  if (closing) return;
  closing = true;
  if (app && app.pid) {
    if (process.platform === 'win32') {
      spawnSync('taskkill', ['/PID', String(app.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      app.kill();
    }
  }
  tunnel.kill();
};
process.once('SIGINT', cleanup);
process.once('SIGTERM', cleanup);
process.once('exit', cleanup);
tunnel.once('error', error => stop(`Could not start SSH: ${error.message}`));
tunnel.once('exit', code => {
  if (!closing) stop(`The SSH tunnel closed unexpectedly${code === null ? '' : ` (exit ${code})`}.`);
});

try {
  await waitForPort(config.localDatabasePort);
} catch (error) {
  cleanup();
  stop(error.message);
}

console.log('\nStarting MS Properties HUB at http://localhost:3001');
console.log('This uses LIVE production data. Do not create, edit, approve, or delete records for design testing.');
console.log('Press Ctrl+C to stop the app and close the tunnel.\n');
app = invokeNpm(['run', 'dev'], { env: childEnv }, true);
app.once('error', error => stop(`Could not start the app: ${error.message}`));
app.once('exit', code => {
  cleanup();
  process.exitCode = code ?? 1;
});
