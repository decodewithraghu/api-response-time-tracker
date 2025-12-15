# Publishing to npm Guide

This guide will help you publish the `api-response-time-tracker` package to npm.

## Prerequisites

1. **npm Account**: Create an account at [npmjs.com](https://www.npmjs.com/signup)
2. **npm CLI**: Ensure you have npm installed (comes with Node.js)
3. **Clean Working Directory**: Commit all changes to git

## Pre-Publication Checklist

✅ Package name is available on npm
✅ All tests pass (`npm test`)
✅ README.md is complete and up-to-date
✅ LICENSE file exists
✅ package.json has correct metadata
✅ .npmignore excludes unnecessary files
✅ Version number follows semantic versioning

## Step-by-Step Publishing Process

### 1. Login to npm

```bash
npm login
```

You'll be prompted for:
- Username
- Password
- Email (public)
- One-time password (if 2FA is enabled)

Verify login:
```bash
npm whoami
```

### 2. Check Package Name Availability

```bash
npm search api-response-time-tracker
```

If the name is taken, you'll need to:
- Choose a different name, or
- Publish as a scoped package: `@decodewithraghu/api-response-time-tracker`

To use a scoped package, update `package.json`:
```json
{
  "name": "@decodewithraghu/api-response-time-tracker"
}
```

### 3. Verify Package Contents

Do a dry run to see what will be published:
```bash
npm pack --dry-run
```

This shows exactly which files will be included in the package.

### 4. Run Tests

Ensure everything works:
```bash
npm test
```

All tests should pass with 100% coverage.

### 5. Build Minified Version

The build process automatically runs before publishing (via `prepublishOnly` script), but you can run it manually:
```bash
npm run build
```

This will:
- Run all tests first
- Create minified versions of all source files in `dist/` directory
- Reduce package size by ~46%
- Generate a build report

### 6. Update Version (if needed)

For subsequent releases, update the version:
```bash
# Patch release (1.0.0 -> 1.0.1) - bug fixes
npm version patch

# Minor release (1.0.0 -> 1.1.0) - new features, backward compatible
npm version minor

# Major release (1.0.0 -> 2.0.0) - breaking changes
npm version major
```

This command:
- Updates version in package.json
- Creates a git commit
- Creates a git tag

### 7. Publish to npm

The build will run automatically before publishing (via `prepublishOnly` script).

For the first publication:
```bash
npm publish
```

For scoped packages, make it public:
```bash
npm publish --access public
```

**Note**: The `prepublishOnly` script will automatically build minified files before publishing.

### 8. Verify Publication

Check your package on npm:
```bash
npm view api-response-time-tracker
```

Or visit: https://www.npmjs.com/package/api-response-time-tracker

### 9. Test Installation

Test that your package can be installed:
```bash
# In a different directory
mkdir test-install
cd test-install
npm init -y
npm install api-response-time-tracker
node -e "console.log(require('api-response-time-tracker'))"
```

### 10. Push to GitHub

Don't forget to push your changes and tags:
```bash
git push
git push --tags
```

## Publishing Updates

When you need to publish updates:

1. Make your changes
2. Run tests: `npm test`
3. Update version: `npm version patch|minor|major`
4. Publish: `npm publish`
5. Push to git: `git push && git push --tags`

## Unpublishing (Use with Caution)

You can unpublish within 72 hours of publishing:
```bash
npm unpublish api-response-time-tracker@1.0.0
```

**Warning**: Unpublishing is permanent and can break projects depending on your package.

## Best Practices

1. **Semantic Versioning**: Follow [semver](https://semver.org/)
   - MAJOR: Breaking changes
   - MINOR: New features (backward compatible)
   - PATCH: Bug fixes

2. **Changelog**: Maintain a CHANGELOG.md file

3. **Git Tags**: Tag releases in git (`npm version` does this automatically)

4. **Test Before Publishing**: Always run tests before publishing

5. **README**: Keep README.md comprehensive and up-to-date

6. **Documentation**: Ensure all APIs are documented

## Troubleshooting

### "You do not have permission to publish"
- Login with `npm login`
- Check you're logged in: `npm whoami`
- For scoped packages, use `--access public`

### "Package name too similar to existing package"
- Choose a different name
- Use a scoped package: `@username/package-name`

### "Version already published"
- Update version using `npm version patch`
- Never republish the same version

### "No README data"
- Ensure README.md exists and has content
- Check that README.md is in the files list

## Support

- npm documentation: https://docs.npmjs.com/
- Package best practices: https://docs.npmjs.com/packages-and-modules/contributing-packages-to-the-registry

---

## Quick Reference Commands

```bash
# Login
npm login

# Check who's logged in
npm whoami

# Verify package contents
npm pack --dry-run

# Run tests
npm test

# Update version
npm version patch|minor|major

# Publish
npm publish

# Publish scoped package
npm publish --access public

# View published package
npm view api-response-time-tracker

# Logout
npm logout
```
