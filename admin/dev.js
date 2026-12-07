import { spawn } from 'child_process';
import path from 'path';

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

console.log('====================================================');
console.log('🚀 Starting Balaji Tour & Travels Full-Stack Setup');
console.log('📦 1. Backend Server   : http://127.0.0.1:5000');
console.log('💻 2. Customer Website : http://localhost:5173');
console.log('🛡️ 3. Admin Panel Portal: http://localhost:5174');
console.log('====================================================\n');

const server = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.resolve('server'),
  stdio: 'inherit',
  shell: true,
});

const client = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.resolve('client'),
  stdio: 'inherit',
  shell: true,
});

const admin = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.resolve('admin'),
  stdio: 'inherit',
  shell: true,
});

function cleanup() {
  console.log('\n🛑 Shutting down server, client, and admin processes...');
  try {
    if (isWindows) {
      if (server.pid) spawn('taskkill', ['/pid', server.pid.toString(), '/f', '/t']);
      if (client.pid) spawn('taskkill', ['/pid', client.pid.toString(), '/f', '/t']);
      if (admin.pid) spawn('taskkill', ['/pid', admin.pid.toString(), '/f', '/t']);
    } else {
      server.kill();
      client.kill();
      admin.kill();
    }
  } catch (err) {
    // ignore
  }
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
