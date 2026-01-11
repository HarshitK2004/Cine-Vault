#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

console.log('🧪 Testing server compilation...\n');

// Change to server directory
process.chdir(path.join(__dirname, 'server'));

// Try to compile TypeScript
const tsc = spawn('npx', ['tsc', '--noEmit'], {
  stdio: 'inherit',
  shell: true
});

tsc.on('close', (code) => {
  if (code === 0) {
    console.log('\n✅ TypeScript compilation successful!');
    console.log('🚀 Server should start without errors now.');
    console.log('\nTo start the full application:');
    console.log('  cd ..');
    console.log('  npm run dev');
  } else {
    console.log('\n❌ TypeScript compilation failed.');
    console.log('Please check the errors above and fix them.');
  }
});

tsc.on('error', (err) => {
  console.error('❌ Failed to run TypeScript compiler:', err.message);
});
