/**
 * Build Script - Minify JavaScript Files
 * Creates minified versions of all source files
 */

const fs = require('fs');
const path = require('path');
const { minify } = require('terser');

const distDir = path.join(__dirname, '..', 'dist');
const srcDir = path.join(__dirname, '..', 'src');
const rootIndexPath = path.join(__dirname, '..', 'index.js');

// Terser options for minification
const terserOptions = {
  compress: {
    dead_code: true,
    drop_console: false,
    drop_debugger: true,
    keep_classnames: true,
    keep_fnames: true,
  },
  mangle: false, // Keep function and variable names for better debugging
  format: {
    comments: /^!/,
  },
};

/**
 * Ensure directory exists
 */
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Minify a single file
 */
async function minifyFile(inputPath, outputPath) {
  const code = fs.readFileSync(inputPath, 'utf8');
  const result = await minify(code, terserOptions);
  
  if (result.error) {
    throw result.error;
  }
  
  ensureDir(path.dirname(outputPath));
  fs.writeFileSync(outputPath, result.code, 'utf8');
  
  const originalSize = Buffer.byteLength(code, 'utf8');
  const minifiedSize = Buffer.byteLength(result.code, 'utf8');
  const reduction = ((1 - minifiedSize / originalSize) * 100).toFixed(2);
  
  console.log(`✓ ${path.relative(process.cwd(), inputPath)}`);
  console.log(`  ${(originalSize / 1024).toFixed(2)}KB → ${(minifiedSize / 1024).toFixed(2)}KB (${reduction}% reduction)`);
  
  return { originalSize, minifiedSize };
}

/**
 * Process all JS files in a directory recursively
 */
async function processDirectory(srcDir, distDir) {
  const files = fs.readdirSync(srcDir);
  
  for (const file of files) {
    const srcPath = path.join(srcDir, file);
    const stat = fs.statSync(srcPath);
    
    if (stat.isDirectory()) {
      await processDirectory(srcPath, path.join(distDir, file));
    } else if (file.endsWith('.js')) {
      const distPath = path.join(distDir, file);
      await minifyFile(srcPath, distPath);
    }
  }
}

/**
 * Main build process
 */
async function build() {
  console.log('🔨 Building minified distribution files...\n');
  
  try {
    // Clean dist directory
    if (fs.existsSync(distDir)) {
      fs.rmSync(distDir, { recursive: true });
    }
    ensureDir(distDir);
    
    let totalOriginal = 0;
    let totalMinified = 0;
    
    // Minify root index.js
    console.log('📦 Root files:');
    const rootStats = await minifyFile(
      rootIndexPath,
      path.join(distDir, 'index.js')
    );
    totalOriginal += rootStats.originalSize;
    totalMinified += rootStats.minifiedSize;
    
    console.log('\n📦 Source files:');
    // Minify all src files
    await processDirectory(srcDir, path.join(distDir, 'src'));
    
    // Calculate totals
    const files = getAllJsFiles(distDir);
    files.forEach(file => {
      const originalFile = file.replace('dist', '.').replace(/\\/g, '/');
      if (fs.existsSync(originalFile)) {
        totalOriginal += fs.statSync(originalFile).size;
      }
      totalMinified += fs.statSync(file).size;
    });
    
    // Create README in dist
    const distReadme = `# Minified Distribution Files

This directory contains minified versions of the source files.

- Original size: ${(totalOriginal / 1024).toFixed(2)}KB
- Minified size: ${(totalMinified / 1024).toFixed(2)}KB
- Reduction: ${((1 - totalMinified / totalOriginal) * 100).toFixed(2)}%

These files are automatically generated. Do not edit directly.

## Usage

You can import from the minified version:

\`\`\`javascript
const { ResponseTimeTracker } = require('api-response-time-tracker/dist');
\`\`\`

Or use the regular version (recommended for development):

\`\`\`javascript
const { ResponseTimeTracker } = require('api-response-time-tracker');
\`\`\`
`;
    fs.writeFileSync(path.join(distDir, 'README.md'), distReadme);
    
    console.log('\n' + '='.repeat(50));
    console.log('✅ Build completed successfully!');
    console.log(`📊 Total original: ${(totalOriginal / 1024).toFixed(2)}KB`);
    console.log(`📊 Total minified: ${(totalMinified / 1024).toFixed(2)}KB`);
    console.log(`📊 Reduction: ${((1 - totalMinified / totalOriginal) * 100).toFixed(2)}%`);
    console.log('='.repeat(50));
  } catch (error) {
    console.error('❌ Build failed:', error);
    process.exit(1);
  }
}

/**
 * Get all JS files recursively
 */
function getAllJsFiles(dir) {
  let results = [];
  const files = fs.readdirSync(dir);
  
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      results = results.concat(getAllJsFiles(filePath));
    } else if (file.endsWith('.js')) {
      results.push(filePath);
    }
  }
  
  return results;
}

// Run build
build();
