# Healthcare ACO Simulator - Debugging Guide

## Overview
This guide provides comprehensive debugging instructions for the ACO Simulator frontend application, including React Developer Tools, TypeScript debugging, and performance monitoring.

## Quick Start Debugging

### 1. VS Code Debugging
The project includes pre-configured debugging configurations in `.vscode/launch.json`:

- **Debug React App (Chrome)**: Launches Chrome with React DevTools
- **Debug React App (Edge)**: Launches Edge with React DevTools  
- **Debug Jest Tests**: Debugs unit tests with breakpoints
- **Debug Current Jest Test**: Debugs the currently open test file
- **Debug Build Process**: Debugs the production build process

### 2. Starting Debug Sessions

#### Option A: Using VS Code
1. Open the Run and Debug panel (Ctrl+Shift+D)
2. Select a configuration from the dropdown
3. Press F5 or click the green play button

#### Option B: Using Terminal
```bash
# Debug development server
npm run dev:debug

# Debug tests
npm run test:debug

# Debug with performance analysis
npm run build:analyze
```

## React Developer Tools Integration

### Browser Extensions
- **Chrome**: Install "React Developer Tools" extension
- **Firefox**: Install "React Developer Tools" extension
- **Edge**: Install "React Developer Tools" extension

### Features Available
- Component tree inspection
- Props and state debugging
- Performance profiling
- Hooks debugging
- Context inspection

## TypeScript Debugging

### Source Maps
- Development: Full source maps enabled
- Production: Disabled for security
- Performance mode: Source maps for analysis

### Breakpoints
Set breakpoints in:
- `.ts` and `.tsx` files
- Jest test files
- Utility functions
- Custom hooks

## Performance Debugging

### Bundle Analysis
```bash
# Generate bundle analysis
npm run performance:analyze

# View results
# Opens browser with interactive bundle visualization
```

### Performance Monitoring
```bash
# Validate performance budget
npm run performance:validate

# Check bundle size limits
npm run build:validate
```

## Environment-Specific Debugging

### Development Environment
```bash
npm run dev
# Hot reload enabled
# Source maps enabled
# Console warnings visible
```

### Staging Environment
```bash
npm run build:staging
npm run preview
# Production-like environment
# Debug logging disabled
```

### Production Environment
```bash
npm run build:prod
npm run preview
# Full optimization
# Console logs removed
```

## Common Debugging Scenarios

### 1. Component Not Rendering
1. Check React DevTools component tree
2. Verify props and state
3. Check for error boundaries
4. Review console for errors

### 2. TypeScript Errors
1. Run `npm run type-check`
2. Check VS Code problems panel
3. Review TypeScript configuration

### 3. Performance Issues
1. Use React DevTools Profiler
2. Check bundle size with `npm run build:analyze`
3. Review network tab for asset loading

### 4. Security Issues
1. Run `npm run security:check`
2. Check CSP violations in console
3. Review security headers

## Debugging Tools Configuration

### VS Code Settings
Located in `.vscode/settings.json`:
- Auto-format on save
- ESLint integration
- TypeScript preferences
- Jest configuration

### Debugging Tasks
Located in `.vscode/tasks.json`:
- Quality gate automation
- Build validation
- Test execution

## Advanced Debugging

### Custom Breakpoints
```typescript
// Conditional breakpoints
if (process.env.NODE_ENV === 'development') {
  debugger; // Only triggers in dev
}

// Performance markers
if (window.performance) {
  performance.mark('component-render-start');
  // ... component logic
  performance.mark('component-render-end');
  performance.measure('component-render', 'component-render-start', 'component-render-end');
}
```

### Memory Leak Detection
1. Use Chrome DevTools Memory tab
2. Take heap snapshots
3. Look for detached DOM nodes
4. Check for event listener leaks

### Network Debugging
1. Use Network tab in DevTools
2. Check for FHIR API calls
3. Monitor bundle loading
4. Verify CSP compliance

## Healthcare-Specific Debugging

### FHIR Data Validation
```bash
# Run FHIR-specific tests
npm run test:fhir

# Validate mock data
npm run test:fhir -- --verbose
```

### Security Compliance
```bash
# Check security rules
npm run security:validate

# Run security tests
npm run test:security
```

### Accessibility Testing
```bash
# Run accessibility tests
npm run test:a11y
```

## Troubleshooting

### Common Issues

#### "Cannot resolve module" errors
1. Check TypeScript path mapping
2. Verify file exists
3. Restart TypeScript server

#### "Module not found" in tests
1. Check Jest moduleNameMapping
2. Verify mock implementations
3. Check test setup files

#### Performance warnings
1. Check bundle size limits
2. Review chunk splitting
3. Analyze dependencies

### Getting Help
1. Check existing issues in project
2. Review debugging documentation
3. Use VS Code debugging features
4. Consult React/TypeScript documentation

## Best Practices

### Development
- Use TypeScript strict mode
- Enable ESLint auto-fix
- Run tests before commits
- Use React DevTools regularly

### Production
- Validate build before deployment
- Check performance metrics
- Verify security headers
- Test accessibility compliance