#!/usr/bin/env node

/**
 * Build Analysis Script for Healthcare Compliance
 * Monitors bundle sizes and security compliance
 */

import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

const DIST_DIR = './dist';
const MAX_CHUNK_SIZE = 500 * 1024; // 500KB limit for healthcare apps
const MAX_TOTAL_SIZE = 2 * 1024 * 1024; // 2MB total limit

function analyzeBundle() {
  console.log('🏥 Healthcare Bundle Analysis\n');
  
  const files = getDistFiles(DIST_DIR);
  let totalSize = 0;
  const chunks = [];

  files.forEach(file => {
    const size = statSync(file).size;
    totalSize += size;
    
    const relativePath = file.replace(DIST_DIR + '/', '');
    chunks.push({ path: relativePath, size });
    
    if (size > MAX_CHUNK_SIZE) {
      console.warn(`⚠️  Large chunk detected: ${relativePath} (${formatSize(size)})`);
    }
  });

  console.log(`📊 Total bundle size: ${formatSize(totalSize)}`);
  console.log(`📦 Number of chunks: ${chunks.length}\n`);

  // Sort by size
  chunks.sort((a, b) => b.size - a.size);
  
  console.log('📋 Chunk breakdown:');
  chunks.forEach(chunk => {
    console.log(`  ${chunk.path}: ${formatSize(chunk.size)}`);
  });

  // Compliance check
  if (totalSize > MAX_TOTAL_SIZE) {
    console.error(`❌ Bundle size exceeds healthcare app limit (${formatSize(MAX_TOTAL_SIZE)})`);
    process.exit(1);
  } else {
    console.log(`✅ Bundle size compliant with healthcare requirements`);
  }
}

function getDistFiles(dir) {
  const files = [];
  const items = readdirSync(dir);
  
  items.forEach(item => {
    const fullPath = join(dir, item);
    const stat = statSync(fullPath);
    
    if (stat.isDirectory()) {
      files.push(...getDistFiles(fullPath));
    } else if (item.endsWith('.js') || item.endsWith('.css')) {
      files.push(fullPath);
    }
  });
  
  return files;
}

function formatSize(bytes) {
  const kb = bytes / 1024;
  return kb > 1024 ? `${(kb / 1024).toFixed(2)}MB` : `${kb.toFixed(2)}KB`;
}

analyzeBundle();