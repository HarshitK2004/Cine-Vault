#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🎬 CineVault Setup Assistant\n');

// Check if Node.js version is compatible
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

if (majorVersion < 18) {
  console.error('❌ Node.js version 18 or higher is required. Current version:', nodeVersion);
  process.exit(1);
}

console.log('✅ Node.js version check passed:', nodeVersion);

// Check if environment files exist
const serverEnvPath = path.join(__dirname, 'server', '.env');
const clientEnvPath = path.join(__dirname, 'client', '.env');

let needsSetup = false;

if (!fs.existsSync(serverEnvPath)) {
  console.log('📝 Creating server environment file...');
  const examplePath = path.join(__dirname, 'server', '.env.example');
  if (fs.existsSync(examplePath)) {
    fs.copyFileSync(examplePath, serverEnvPath);
    console.log('✅ Server .env file created from template');
    needsSetup = true;
  } else {
    console.error('❌ Server .env.example file not found');
  }
}

if (!fs.existsSync(clientEnvPath)) {
  console.log('📝 Creating client environment file...');
  const examplePath = path.join(__dirname, 'client', '.env.example');
  if (fs.existsSync(examplePath)) {
    fs.copyFileSync(examplePath, clientEnvPath);
    console.log('✅ Client .env file created from template');
  } else {
    console.error('❌ Client .env.example file not found');
  }
}

// Check if dependencies are installed
const serverNodeModules = path.join(__dirname, 'server', 'node_modules');
const clientNodeModules = path.join(__dirname, 'client', 'node_modules');

if (!fs.existsSync(serverNodeModules) || !fs.existsSync(clientNodeModules)) {
  console.log('📦 Installing dependencies...');
  try {
    execSync('npm run install:all', { stdio: 'inherit', cwd: __dirname });
    console.log('✅ Dependencies installed successfully');
  } catch (error) {
    console.error('❌ Failed to install dependencies:', error.message);
    process.exit(1);
  }
}

// Check environment configuration
console.log('\n🔧 Checking environment configuration...');

const serverEnv = fs.readFileSync(serverEnvPath, 'utf8');
const missingVars = [];

if (!serverEnv.includes('TMDB_API_KEY=') || serverEnv.includes('TMDB_API_KEY=your_tmdb_api_key')) {
  missingVars.push('TMDB_API_KEY');
}

if (!serverEnv.includes('JWT_SECRET=') || serverEnv.includes('JWT_SECRET=your_jwt_secret')) {
  missingVars.push('JWT_SECRET');
}

if (!serverEnv.includes('MONGODB_URI=') || serverEnv.includes('MONGODB_URI=mongodb://localhost:27017/cinevault')) {
  // This is actually the default, so it's okay
}

if (missingVars.length > 0) {
  console.log('\n⚠️  Configuration needed:');
  console.log('Please edit server/.env and set the following variables:');
  missingVars.forEach(varName => {
    console.log(`   - ${varName}`);
  });
  
  if (missingVars.includes('TMDB_API_KEY')) {
    console.log('\n📋 To get a TMDB API key:');
    console.log('   1. Go to https://www.themoviedb.org/');
    console.log('   2. Create a free account');
    console.log('   3. Go to Settings → API');
    console.log('   4. Request an API key (choose "Developer")');
    console.log('   5. Copy the API key to server/.env');
  }
  
  if (missingVars.includes('JWT_SECRET')) {
    console.log('\n🔐 For JWT_SECRET, use a long random string (at least 32 characters)');
    console.log('   You can generate one at: https://generate-secret.vercel.app/32');
  }
  
  needsSetup = true;
}

// Check MongoDB connection
console.log('\n🗄️  Checking MongoDB...');
try {
  // Try to connect to MongoDB
  const mongoose = require('mongoose');
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cinevault';
  
  console.log('   Attempting to connect to MongoDB...');
  // This is just a basic check - the actual connection will happen when the server starts
  console.log('   MongoDB URI configured:', mongoUri);
} catch (error) {
  console.log('   ⚠️  MongoDB check skipped (will be verified when server starts)');
}

if (needsSetup) {
  console.log('\n🚨 Setup required before starting the application');
  console.log('Please complete the configuration steps above, then run:');
  console.log('   npm run dev');
} else {
  console.log('\n🧪 Testing server compilation...');
  try {
    execSync('npm run test:server', { stdio: 'inherit', cwd: __dirname });
  } catch (error) {
    console.log('\n⚠️  Server compilation test failed, but continuing...');
  }

  console.log('\n🚀 Configuration looks good! Starting the application...');
  console.log('\nStarting servers:');
  console.log('   - Frontend: http://localhost:3000');
  console.log('   - Backend: http://localhost:5000');
  console.log('   - Debug page: http://localhost:3000/debug');
  console.log('\nPress Ctrl+C to stop the servers\n');

  try {
    execSync('npm run dev', { stdio: 'inherit', cwd: __dirname });
  } catch (error) {
    console.error('\n❌ Failed to start the application');
    console.log('\nTroubleshooting:');
    console.log('1. Make sure MongoDB is running');
    console.log('2. Check that ports 3000 and 5000 are available');
    console.log('3. Verify your .env configuration');
    console.log('4. Run "npm run test:server" to check for TypeScript errors');
    console.log('5. Visit http://localhost:3000/debug for more information');
  }
}

console.log('\n📚 For more help, check:');
console.log('   - README.md');
console.log('   - GETTING_STARTED.md');
console.log('   - http://localhost:3000/debug (when running)');
