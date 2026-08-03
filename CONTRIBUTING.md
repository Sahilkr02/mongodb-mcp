# Contributing to MongoDB Memory MCP Server

Thank you for your interest in contributing to the **MongoDB Memory MCP Server**! We welcome contributions from developers of all skill levels.

---

## 1. Getting Started

1. **Fork the Repository**: Create a personal fork on GitHub.
2. **Clone Locally**:
   ```bash
   git clone https://github.com/your-username/mongodb-memory-mcp.git
   cd mongodb-mcp
   ```
3. **Install Dependencies**:
   ```bash
   npm install
   ```
4. **Copy Environment File**:
   ```bash
   cp .env.example .env
   ```

---

## 2. Development Workflow

- All development work should take place on a feature branch (`git checkout -b feat/my-new-feature`).
- Run Vitest tests and ESLint locally before submitting a Pull Request:
  ```bash
  # Run full test suite (99 vitest tests)
  npm test

  # Run ESLint checks
  npm run lint

  # Format code with Prettier
  npm run format
  ```

---

## 3. Pull Request Guidelines

- Ensure your branch is up-to-date with `main`.
- Include unit/integration tests for any new feature or bug fix.
- Follow the existing code architecture (Clean Layered Architecture with ESM imports).
- Ensure all commit messages follow conventional commit style (`feat: ...`, `fix: ...`, `docs: ...`).

Thank you for helping build the future of AI Agent persistent memory!
