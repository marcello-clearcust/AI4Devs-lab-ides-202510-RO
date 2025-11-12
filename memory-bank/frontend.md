# Frontend Architecture

## Technology Stack
- **Framework**: React 18.3.1
- **Language**: TypeScript 4.9.5
- **Build Tool**: Create React App (react-scripts 5.0.1)
- **Testing**: Jest, React Testing Library
- **Environment**: dotenv 16.4.5

## Project Structure
```
frontend/
├── src/
│   ├── App.tsx           # Main App component
│   ├── index.tsx         # Entry point
│   ├── App.css           # App styles
│   ├── index.css         # Global styles
│   ├── logo.svg          # React logo
│   ├── reportWebVitals.ts
│   ├── setupTests.ts
│   └── tests/            # Test files
├── public/
│   ├── index.html        # HTML template
│   ├── favicon.ico
│   ├── logo192.png
│   ├── logo512.png
│   ├── manifest.json
│   └── robots.txt
├── build/                # Production build output
├── tsconfig.json         # TypeScript configuration
└── package.json
```

## Entry Point
- **File**: `src/index.tsx`
- **Development Server**: http://localhost:3000
- **Default App**: Basic React app with logo and "Learn React" link

## Scripts
- `npm start`: Start development server (react-scripts start)
- `npm run build`: Create production build
- `npm test`: Run tests with Jest
- `npm run eject`: Eject from Create React App (irreversible)

## TypeScript Configuration
- **Target**: ES5
- **JSX**: react-jsx
- **Module**: ESNext
- **Strict Mode**: Enabled
- **No Emit**: true (CRA handles compilation)

## Browser Support
- **Production**: >0.2% market share, not dead, not op_mini all
- **Development**: Latest Chrome, Firefox, Safari

## Build Output
- Optimized production build
- Static assets in `build/static/`
- Can be served with static server (e.g., `serve -s build`)

## Development Notes
- Uses Create React App (CRA) - not maintained anymore but functional
- Some deprecated Babel plugins may show warnings
- Hot reload enabled in development mode
- Environment variables can be configured via `.env` files

## API Client Patterns

### Authentication
- JWT token stored in `localStorage` (`src/utils/auth.ts`)
- Token included in `Authorization` header for all API requests
- Automatic redirect to login on 401 Unauthorized

### Caching Strategy
- Implement caching for frequently called APIs (e.g., degree/position options)
- Cache duration: 5 minutes
- Fallback to cached data if request fails
- Prevents duplicate API calls (especially important with React StrictMode)

```typescript
// Example caching pattern
const optionsCache: {
  degrees: { data: DegreeOption[]; timestamp: number } | null;
} = { degrees: null };

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const fetchDegreeOptions = async (): Promise<DegreeOption[]> => {
  const now = Date.now();
  if (optionsCache.degrees && (now - optionsCache.degrees.timestamp) < CACHE_DURATION) {
    return optionsCache.degrees.data;
  }
  // ... fetch and cache
};
```

### Error Handling
- Convert structured API errors to user-friendly messages
- Display errors in AlertMessage component
- Handle network errors gracefully

## File Upload Components

### FileUpload Component Pattern
- Use Material-UI Button with direct `onClick` handler
- **Do NOT** use `component="span"` prop (causes click issues)
- Trigger hidden file input via `ref.current.click()`
- Add `setTimeout` to ensure click happens after event propagation
- See [known-issues.md](known-issues.md#material-ui-button-not-triggering-file-input) for details

```typescript
const handleButtonClick = () => {
  setTimeout(() => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  }, 0);
};

<Button
  type="button" // Prevent form submission
  onClick={handleButtonClick}
  // Do NOT use component="span"
>
  Subir CV
</Button>
```

## React Hook Form Patterns

### FormProvider Usage
- Wrap form with `FormProvider` to enable `useFormContext()` in nested components
- Use `useFieldArray` for dynamic form fields (education, work experience)

```typescript
const methods = useForm<FormData>({ defaultValues: {...} });

return (
  <FormProvider {...methods}>
    <form onSubmit={methods.handleSubmit(onSubmit)}>
      <EducationSection /> {/* Can use useFormContext() */}
    </form>
  </FormProvider>
);
```

### Autocomplete Patterns
- Material-UI Autocomplete with `freeSolo` for predefined + custom values
- Manage `degreeId`/`degreeCustom` or `positionId`/`positionCustom` fields
- Fetch options from API with caching
- See [known-issues.md](known-issues.md#react-strictmode-causing-429-errors) for caching considerations

## Known Warnings
- `babel-preset-react-app` imports deprecated packages
- Consider adding `@babel/plugin-proposal-private-property-in-object` to devDependencies
- Some dependencies may show deprecation warnings but are still functional

## Common Issues
- See [known-issues.md](known-issues.md) for common bugs and solutions
- React StrictMode causes double API calls in development - implement caching
- Material-UI Button click issues - use direct onClick handler

