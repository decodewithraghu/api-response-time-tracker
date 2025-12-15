#!/usr/bin/env node

/**
 * Validation script to check project structure
 * Run: node scripts/validate-structure.js
 */

const fs = require('fs');
const path = require('path');

const projectRoot = path.join(__dirname, '..');

const requiredStructure = {
  'Root Files': [
    'index.js',
    'package.json',
    'README.md'
  ],
  'src/': [
    'ResponseTimeTracker.js',
    'ServiceTimingTracker.js',
    'TimingLogger.js',
    'RestApiService.js',
    'index.js'
  ],
  'src/patterns/': [
    'TimingFactory.js',
    'PerformanceObserver.js',
    'LoggingStrategy.js',
    'index.js'
  ],
  'examples/': [
    'example.js',
    'USAGE_EXAMPLES.js',
    'nested-services-example.js'
  ],
  '__tests__/': [
    'ResponseTimeTracker.test.js',
    'ServiceTimingTracker.test.js',
    'TimingLogger.test.js',
    'integration.test.js'
  ]
};

console.log('\n🔍 Validating Project Structure...\n');

let allValid = true;

for (const [directory, files] of Object.entries(requiredStructure)) {
  const dirPath = directory === 'Root Files' 
    ? projectRoot 
    : path.join(projectRoot, directory);
  
  console.log(`\n📁 ${directory}`);
  
  for (const file of files) {
    const filePath = path.join(dirPath, file);
    const exists = fs.existsSync(filePath);
    
    if (exists) {
      console.log(`  ✅ ${file}`);
    } else {
      console.log(`  ❌ ${file} - MISSING`);
      allValid = false;
    }
  }
}

console.log('\n' + '='.repeat(50));
if (allValid) {
  console.log('✅ All required files are present!');
  console.log('📦 Project structure is valid.\n');
  process.exit(0);
} else {
  console.log('❌ Some required files are missing!');
  console.log('⚠️  Please check the structure.\n');
  process.exit(1);
}
