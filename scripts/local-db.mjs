import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const local = resolve('.local');
const data = resolve('.local/postgres');
const envFile = resolve('.env');
const command = process.argv[2] || 'start';
function run(bin, args, options = {}) {
  const result = spawnSync(bin, args, { stdio: 'inherit', ...options });
  if (result.error || result.status !== 0) throw new Error(`${bin} failed. ${result.error?.message || 'See output above.'}`);
}
try {
  if (command === 'stop') { run('pg_ctl', ['-D', data, 'stop', '-m', 'fast']); process.exit(0); }
  for (const bin of ['initdb','pg_ctl','psql']) if (spawnSync(bin, ['--version'], { stdio: 'ignore' }).status !== 0) throw new Error(`Install PostgreSQL and add ${bin} to PATH first.`);
  mkdirSync(local, { recursive: true, mode: 0o700 });
  if (!existsSync(envFile)) {
    const dbPassword = randomBytes(24).toString('hex');
    const adminPassword = randomBytes(18).toString('base64url');
    writeFileSync(envFile, `DATABASE_URL="postgresql://estate_admin:${dbPassword}@127.0.0.1:5433/smart_clan_estates?schema=public"\nADMIN_EMAIL="admin@smartclan.local"\nADMIN_PASSWORD="${adminPassword}"\n`, { mode: 0o600 });
  }
  const env = Object.fromEntries(readFileSync(envFile, 'utf8').split('\n').filter(l => l.includes('=') && !l.startsWith('#')).map(l => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, '')]; }));
  const url = new URL(env.DATABASE_URL);
  if (url.hostname !== '127.0.0.1' || url.port !== '5433' || url.username !== 'estate_admin' || url.pathname !== '/smart_clan_estates') throw new Error('The local setup script requires its own database on 127.0.0.1:5433 with user estate_admin and database smart_clan_estates. For a custom .env, use db:generate, db:deploy and db:seed directly.');
  const pwfile = resolve('.local/db-password');
  writeFileSync(pwfile, decodeURIComponent(url.password), { mode: 0o600 });
  if (!existsSync(resolve(data, 'PG_VERSION'))) run('initdb', ['-D', data, '-U', 'estate_admin', '--auth-host=scram-sha-256', '--auth-local=scram-sha-256', `--pwfile=${pwfile}`, '--no-locale', '-E', 'UTF8']);
  if (spawnSync('pg_ctl', ['-D', data, 'status'], { stdio: 'ignore' }).status !== 0) run('pg_ctl', ['-D', data, '-l', resolve('.local/postgres.log'), '-o', '-p 5433 -h 127.0.0.1 -k /tmp', 'start']);
  const pgEnv = { ...process.env, PGPASSWORD: decodeURIComponent(url.password) };
  const args = ['-h','127.0.0.1','-p','5433','-U','estate_admin','-d','postgres','-v','ON_ERROR_STOP=1'];
  const check = spawnSync('psql', [...args, '-tAc', "SELECT 1 FROM pg_database WHERE datname='smart_clan_estates'"], { encoding: 'utf8', env: pgEnv });
  if (check.status !== 0) throw new Error('Could not connect to the isolated PostgreSQL instance.');
  if (check.stdout.trim() !== '1') run('psql', [...args, '-c', 'CREATE DATABASE smart_clan_estates'], { env: pgEnv });
  const require = createRequire(import.meta.url);
  const prisma = require.resolve('prisma/build/index.js');
  run(process.execPath, [prisma, 'generate'], { env: { ...process.env, ...env } });
  run(process.execPath, [prisma, 'migrate', 'deploy'], { env: { ...process.env, ...env } });
  run(process.execPath, ['--env-file=.env', 'scripts/seed.mjs', ...(process.argv.includes('--demo') ? ['--demo'] : [])]);
  console.log('\nReady. Run npm run dev and open http://localhost:3001. Your admin email and generated password are in MSPropertiesHUB/.env.');
} catch (error) {
  console.error(`\nLocal setup stopped: ${error.message}\nIf this is a restricted execution session, run this command in your Mac Terminal.`);
  process.exitCode = 1;
}
