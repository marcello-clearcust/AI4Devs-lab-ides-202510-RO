# Memory Bank

This directory contains structured documentation files that provide context to AI assistants working on this project. These files help maintain consistency and provide important project information across different chat sessions.

## Purpose

The memory bank system helps:
- Maintain context about project structure and decisions
- Document architecture and design choices
- Provide consistent patterns and conventions
- Store important configuration details
- Guide development workflows

## Files Overview

### Core Documentation
- **project-overview.md**: General project information, structure, and key details
- **architecture.md**: Architecture decisions and design choices
- **common-patterns.md**: Code conventions, patterns, and best practices

### Component-Specific
- **backend.md**: Backend architecture, structure, and patterns
- **frontend.md**: Frontend architecture, structure, and patterns
- **database.md**: Database configuration, Prisma setup, and connection details
- **docker.md**: Docker configuration and container management

### Workflow
- **development-workflow.md**: Common development workflows, commands, and procedures

### Security & Issues
- **security.md**: Security best practices, authentication, encryption, and security patterns
- **known-issues.md**: Common bugs encountered during development and their solutions

## Usage

### For AI Assistants
- Reference these files when working on the project
- Update files when making significant changes
- Follow patterns documented here for consistency

### For Developers
- Read relevant files before starting work on a component
- Update files when introducing new patterns or making architectural changes
- Keep files synchronized with actual codebase

## Maintenance

### When to Update
- Adding new major features or components
- Changing architecture or design patterns
- Updating dependencies or configuration
- Introducing new conventions or standards

### How to Update
1. Edit the relevant memory bank file
2. Keep information accurate and up-to-date
3. Follow the existing format and structure
4. Document decisions and reasoning

## File Structure

Each file follows a consistent structure:
- Clear headings and sections
- Code examples where relevant
- Configuration details
- Important notes and warnings
- Common commands and workflows

## Integration with Cursor

The `.cursorrules` file in the project root configures Cursor to:
- Reference memory bank files for context
- Follow project-specific rules and conventions
- Maintain consistency across chat sessions

See `.cursorrules` for detailed configuration.

