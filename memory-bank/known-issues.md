# Known Issues and Solutions

This document catalogs common bugs encountered during development and their solutions.

## Table of Contents
- [Backend Issues](#backend-issues)
- [Frontend Issues](#frontend-issues)
- [Database Issues](#database-issues)
- [Development Environment Issues](#development-environment-issues)

## Backend Issues

### Multer fileFilter: file.size is undefined

**Problem**: 
When validating file size in Multer's `fileFilter` callback, `file.size` is `undefined`. This causes validation to fail even for valid files.

**Root Cause**: 
Multer's `fileFilter` callback runs **before** the file is fully processed and uploaded. At this point, only file metadata (name, mimetype, fieldname) is available, not the file size.

**Error Example**:
```
File validation FAILED: El archivo no debe exceder 2MB
File size: undefined
```

**Solution**:
- **Do NOT** validate file size in `fileFilter` callback
- Use Multer's `limits.fileSize` option instead
- Only validate file **type** in `fileFilter` callback

**Correct Pattern**:
```typescript
// backend/src/middleware/upload.ts
const fileFilter = (
  req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  // Only validate file type here - size is validated by Multer limits
  if (!validateFileType(file)) {
    cb(new Error('El archivo debe ser PDF o DOCX'));
  } else {
    cb(null, true);
  }
};

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE, // Multer handles size validation automatically
  },
  fileFilter, // Only validates type
});
```

**Reference**: See [backend.md](backend.md#file-upload-middleware) for more details.

---

### Port Already in Use (EADDRINUSE)

**Problem**: 
Backend server fails to start with error: `Error: listen EADDRINUSE: address already in use :::3010`

**Root Cause**: 
Another process is already using port 3010 (likely a previous instance of the backend server).

**Solution**:

**Windows PowerShell**:
```powershell
# Find process using port
netstat -ano | findstr ":3010"

# Kill process (replace PID with actual process ID)
taskkill /F /PID <PID>
```

**Linux/Mac**:
```bash
# Find process using port
lsof -i :3010

# Kill process
kill -9 <PID>
```

**Prevention**:
- Always stop servers properly (Ctrl+C)
- Check for running processes before starting server
- Use process managers (PM2, nodemon) that handle restarts gracefully

---

### MulterError Not Handled Properly

**Problem**: 
Multer errors (like `LIMIT_FILE_SIZE`) are not caught by error handler, causing generic 500 errors.

**Solution**:
Import `MulterError` from `multer` and handle it explicitly in error handler:

```typescript
// backend/src/middleware/errorHandler.ts
import { MulterError } from 'multer';

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Multer file upload errors
  if (err instanceof MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({
        message: 'Error de validación',
        errors: {
          cvFile: 'El archivo no debe exceder 2MB',
        },
      });
      return;
    }
    // Handle other Multer errors...
  }
  // ... rest of error handler
};
```

---

## Frontend Issues

### Material-UI Button Not Triggering File Input

**Problem**: 
File upload button doesn't open file selection dialog when clicked.

**Root Cause**: 
Using `component="span"` prop on Material-UI Button prevents proper click handling, especially when combined with `type="button"`.

**Solution**:
- Remove `component="span"` prop
- Use direct `onClick` handler that triggers the hidden file input
- Add `setTimeout` to ensure click happens after event propagation

**Correct Pattern**:
```typescript
// frontend/src/components/common/FileUpload.tsx
const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, selectedFile }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleButtonClick = () => {
    setTimeout(() => {
      if (fileInputRef.current) {
        fileInputRef.current.click();
      }
    }, 0);
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx"
        onChange={(e) => onFileSelect(e.target.files?.[0] || null)}
        style={{ display: 'none' }}
      />
      <Button
        type="button" // Important: prevent form submission
        variant="outlined"
        onClick={handleButtonClick} // Direct handler
        // Do NOT use component="span"
      >
        Subir CV
      </Button>
    </>
  );
};
```

**Reference**: See [frontend.md](frontend.md#file-upload-components) for more details.

---

### React StrictMode Causing 429 Errors

**Problem**: 
In development, React StrictMode causes `useEffect` hooks to run twice, leading to duplicate API calls and 429 "Too Many Requests" errors.

**Root Cause**: 
React 18's StrictMode intentionally double-invokes effects in development to help detect side effects. This causes API calls to be made twice.

**Solution**:

**Option 1: Increase Rate Limits in Development**
```typescript
// backend/src/middleware/rateLimiter.ts
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'development' ? 1000 : 100, // Higher limit in dev
  message: { message: 'Demasiadas solicitudes', errors: {} },
});
```

**Option 2: Implement Caching**
```typescript
// frontend/src/utils/api.ts
const optionsCache: {
  degrees: { data: DegreeOption[]; timestamp: number } | null;
  positions: { data: PositionOption[]; timestamp: number } | null;
} = {
  degrees: null,
  positions: null,
};

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const fetchDegreeOptions = async (): Promise<DegreeOption[]> => {
  const now = Date.now();
  // Return cached data if available and fresh
  if (optionsCache.degrees && (now - optionsCache.degrees.timestamp) < CACHE_DURATION) {
    return optionsCache.degrees.data;
  }

  try {
    const response = await authenticatedFetch(`${API_BASE_URL}/api/degrees`);
    const data = await response.json();
    const degrees = data.data || [];
    
    // Update cache
    optionsCache.degrees = {
      data: degrees,
      timestamp: now,
    };
    
    return degrees;
  } catch (error) {
    // Fallback to cached data if request fails
    if (optionsCache.degrees) {
      return optionsCache.degrees.data;
    }
    throw error;
  }
};
```

**Best Practice**: Use both solutions - caching for better UX and higher rate limits for development.

---

### API Response Format Mismatch

**Problem**: 
Frontend expects `{ data: [...] }` format but backend returns plain array `[...]`, causing frontend to fail.

**Solution**:
Always wrap array responses in a `data` object:

```typescript
// backend/src/controllers/optionsController.ts
export const getDegreeOptions = async (
  req: Request,
  res: Response
): Promise<void> => {
  const degrees = await prisma.degreeOption.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true },
  });

  res.json({ data: degrees }); // Wrap in data object
};
```

**Best Practice**: Standardize API response format:
- Success with data: `{ data: {...} }` or `{ data: [...] }`
- Success with message: `{ message: "...", data: {...} }`
- Error: `{ message: "...", errors: {...} }`

---

### FormProvider Context Not Available

**Problem**: 
Nested components can't access form context when using `useFormContext()`.

**Root Cause**: 
Form component not wrapped with `FormProvider`.

**Solution**:
Wrap form with `FormProvider`:

```typescript
// frontend/src/components/CandidateForm/AddCandidateForm.tsx
import { useForm, FormProvider } from 'react-hook-form';

const AddCandidateForm: React.FC = () => {
  const methods = useForm<CandidateFormData>({
    defaultValues: { /* ... */ },
  });

  return (
    <FormProvider {...methods}> {/* Wrap with FormProvider */}
      <form onSubmit={methods.handleSubmit(onSubmit)}>
        {/* Nested components can now use useFormContext() */}
        <EducationSection />
      </form>
    </FormProvider>
  );
};
```

---

## Database Issues

### PostgreSQL Advisory Lock Timeout

**Problem**: 
Database migrations fail with timeout errors related to advisory locks.

**Root Cause**: 
PostgreSQL advisory locks from previous operations not released properly.

**Solution**:
Restart Docker container to clear locks:

```bash
docker-compose restart db
```

**Prevention**:
- Always wait for migrations to complete
- Don't interrupt migration processes
- Use `migrate deploy` instead of `migrate dev` in production

---

### Prisma Client Not Generated After Schema Changes

**Problem**: 
TypeScript errors after updating Prisma schema because Prisma Client not regenerated.

**Solution**:
Always generate Prisma Client after schema changes:

```bash
cd backend
cmd /c npm run prisma:generate
```

**Best Practice**: 
Prisma migrations automatically generate the client, but if you edit schema manually, remember to regenerate.

---

## Development Environment Issues

### PowerShell Execution Policy Errors

**Problem**: 
PowerShell blocks npm scripts with execution policy errors.

**Solution**:
Use `cmd /c` prefix to bypass PowerShell restrictions:

```powershell
# Instead of:
npm install

# Use:
cmd /c npm install
```

**Alternative**: Change execution policy (requires admin):
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

**Reference**: See [development-workflow.md](development-workflow.md#powershell-execution-policy-workaround) for details.

---

### Environment Variables Not Loading

**Problem**: 
Backend can't read environment variables from `.env` file.

**Root Cause**: 
`dotenv.config()` not called before accessing `process.env`, or `.env` file in wrong location.

**Solution**:
- Ensure `dotenv.config()` is called at the top of `backend/src/index.ts`
- Verify `.env` file is in `backend/` directory (same level as `package.json`)
- Restart server after changing `.env` file

```typescript
// backend/src/index.ts
import dotenv from 'dotenv';

dotenv.config(); // Must be called first

// Now process.env is available
const port = process.env.PORT || 3010;
```

---

## Prevention Checklist

When implementing new features:
- [ ] Test file uploads with various file sizes
- [ ] Verify API response format matches frontend expectations
- [ ] Check for port conflicts before starting servers
- [ ] Implement caching for frequently called APIs
- [ ] Handle Multer errors explicitly in error handler
- [ ] Test with React StrictMode enabled
- [ ] Verify environment variables are loaded
- [ ] Generate Prisma Client after schema changes
- [ ] Test error handling with invalid inputs
- [ ] Verify rate limits work correctly in development

## Reporting New Issues

When encountering a new issue:
1. Document the problem clearly
2. Identify root cause
3. Provide solution with code examples
4. Add to this document
5. Update relevant memory bank files if needed

