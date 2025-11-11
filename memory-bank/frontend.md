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

## Known Warnings
- `babel-preset-react-app` imports deprecated packages
- Consider adding `@babel/plugin-proposal-private-property-in-object` to devDependencies
- Some dependencies may show deprecation warnings but are still functional

