#!/usr/bin/env node

/**
 * CLI tool to visualize the project structure
 * Run: node scripts/show-structure.js
 */

const fs = require('fs');
const path = require('path');

const projectRoot = path.join(__dirname, '..');

function getFileSize(filePath) {
  const stats = fs.statSync(filePath);
  const sizeInKB = (stats.size / 1024).toFixed(2);
  return `${sizeInKB} KB`;
}

function listDirectory(dir, prefix = '', isLast = true) {
  const items = fs.readdirSync(dir, { withFileTypes: true });
  const filtered = items.filter(item => 
    !item.name.startsWith('.') && 
    item.name !== 'node_modules' && 
    item.name !== 'coverage'
  );

  filtered.forEach((item, index) => {
    const isLastItem = index === filtered.length - 1;
    const fullPath = path.join(dir, item.name);
    const connector = isLastItem ? '└── ' : '├── ';
    
    if (item.isDirectory()) {
      console.log(`${prefix}${connector}📁 ${item.name}/`);
      const newPrefix = prefix + (isLastItem ? '    ' : '│   ');
      listDirectory(fullPath, newPrefix, isLastItem);
    } else {
      const ext = path.extname(item.name);
      let icon = '📄';
      if (ext === '.js') icon = '📜';
      if (ext === '.json') icon = '⚙️';
      if (ext === '.md') icon = '📚';
      if (item.name.includes('test')) icon = '🧪';
      
      const size = getFileSize(fullPath);
      console.log(`${prefix}${connector}${icon} ${item.name} (${size})`);
    }
  });
}

console.log('\n📦 API Response Time Tracker - Project Structure\n');
console.log('c:\\projects\\js\\benchmarking\\');
listDirectory(projectRoot);

console.log('\n📊 Summary:');
console.log('├── Core Modules: 4 files (index.js + 3 core classes)');
console.log('├── Design Patterns: 3 files in patterns/');
console.log('├── Sample Services: 4 files in services/');
console.log('├── Tests: 4 files in __tests__/');
console.log('├── Documentation: 6 markdown files');
console.log('└── Examples: 2 files\n');
