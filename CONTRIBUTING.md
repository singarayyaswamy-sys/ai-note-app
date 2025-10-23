# Contributing to AI Meeting Summarizer

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them learn
- Focus on constructive feedback
- Respect differing viewpoints

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported
2. Use the bug report template
3. Include:
   - Clear description
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots if applicable
   - Environment details

### Suggesting Features

1. Check if the feature has been suggested
2. Use the feature request template
3. Explain the use case and benefits
4. Provide examples if possible

### Pull Requests

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Make your changes
4. Write/update tests
5. Update documentation
6. Commit with clear messages
7. Push to your fork
8. Open a pull request

## Development Setup

### Prerequisites
- Node.js 18+
- Python 3.10+
- Java 17+
- Docker

### Setup Steps
```bash
# Clone your fork
git clone https://github.com/your-username/ai-note-app.git
cd ai-note-app

# Install dependencies
cd frontend && npm install
cd ../backend/api-gateway && npm install

# Start services
cd infrastructure
docker-compose up -d
```

## Coding Standards

### JavaScript/React
- Use ES6+ features
- Follow Airbnb style guide
- Use functional components with hooks
- Write meaningful variable names
- Add JSDoc comments for complex functions

### Java
- Follow Google Java Style Guide
- Use meaningful class and method names
- Add Javadoc for public APIs
- Keep methods small and focused

### Python
- Follow PEP 8
- Use type hints
- Write docstrings
- Keep functions small

### Git Commit Messages
```
feat: add new feature
fix: fix bug
docs: update documentation
style: format code
refactor: refactor code
test: add tests
chore: update dependencies
```

## Testing

### Frontend Tests
```bash
cd frontend
npm test
```

### Backend Tests
```bash
# Java
cd backend/user-service
mvn test

# Python
cd backend/transcription-service
pytest
```

## Documentation

- Update README.md for major changes
- Add API documentation for new endpoints
- Update architecture docs for structural changes
- Include code comments for complex logic

## Review Process

1. Automated checks must pass
2. Code review by maintainers
3. Address feedback
4. Approval and merge

## Questions?

- Open a discussion on GitHub
- Join our community chat
- Email: dev@aimeetingsummarizer.com

Thank you for contributing! 🎉
