# Project Structure

## Directory Organization

```
src/
├── components/          # React components
│   ├── index.ts        # Barrel export for all components
│   ├── ImageUpload.tsx
│   ├── ImagePreview.tsx
│   ├── CropControls.tsx
│   ├── ActionButtons.tsx
│   └── PresetManager.tsx
├── utils/              # Utility functions
│   ├── imageUtils.ts   # Canvas API image processing
│   ├── presetStorage.ts # LocalStorage preset management
│   └── zipUtils.ts     # ZIP file generation
├── test/               # Test configuration
│   └── setup.ts        # Vitest setup file
├── assets/             # Static assets (images, icons)
├── types.ts            # TypeScript type definitions
├── App.tsx             # Main application component
├── App.css             # Application styles
└── main.tsx            # Application entry point
```

## Architecture Patterns

### Component Organization

- **Minimal component separation** - Keep components focused and simple
- **Barrel exports** - Use `index.ts` to export all components from a directory
- **Co-located types** - Export TypeScript interfaces alongside components
- **Co-located tests** - Place `.test.tsx` files next to components

### State Management

- **React state only** - No external state management libraries
- **Lift state up** - State lives in `App.tsx` and flows down via props
- **Derived values** - Calculate values from state rather than storing them

### Code Style

- **Explicit typing** - Always specify function return types and parameter types
- **JSDoc comments** - Document functions with purpose and requirements
- **Korean comments** - Use Korean for inline comments and documentation
- **Requirement tracing** - Reference requirement IDs in comments (e.g., `Requirements: 1.2, 1.3`)

### File Naming

- **PascalCase** - Component files (e.g., `ImageUpload.tsx`)
- **camelCase** - Utility files (e.g., `imageUtils.ts`)
- **Descriptive names** - Names should clearly indicate purpose

## Testing Conventions

- Test files use `.test.tsx` or `.test.ts` extension
- Tests co-located with source files
- Use Testing Library for component tests
- Vitest globals enabled (no need to import `describe`, `it`, `expect`)

## Import Conventions

- Use barrel exports from `components/index.ts`
- Group imports: React → external libraries → internal modules
- Prefer named exports over default exports (except for main component)
