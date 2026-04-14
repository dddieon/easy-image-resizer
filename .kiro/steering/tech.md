# Tech Stack

## Core Technologies

- **React 19.2.4** - UI framework
- **TypeScript 5.9.3** - Type-safe JavaScript
- **Vite 8.0.0** - Build tool and dev server

## Key Libraries

- **jszip 3.10.1** - ZIP file generation for batch downloads
- **Canvas API** - Native browser API for pixel-accurate image processing

## Testing

- **Vitest 4.1.0** - Test runner with Vite integration
- **@testing-library/react 16.3.2** - React component testing
- **jsdom 28.1.0** - DOM environment for tests

## Code Quality

- **ESLint 9.39.4** - Linting with TypeScript support
- **typescript-eslint 8.56.1** - TypeScript-specific lint rules
- Strict TypeScript configuration enabled

## Common Commands

```bash
# Development
npm run dev              # Start dev server with HMR

# Building
npm run build            # Type check + production build

# Testing
npm run test             # Run tests once
npm run test:watch       # Run tests in watch mode

# Code Quality
npm run lint             # Run ESLint
npm run preview          # Preview production build
```

## Build Configuration

- Target: ES2020+ (modern browsers)
- Module: ESNext with bundler resolution
- JSX: react-jsx (automatic runtime)
- Test environment: jsdom with globals enabled
