## v1.10.0

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v1.9.1...v1.10.0)

### 🚀 Enhancements

- Honour the configured image fit and start every new image untransformed ([26510f8](https://github.com/NamesMT/vue-modern-cropper/commit/26510f8))
- Emit ready and error events instead of leaving a failed load uncaught ([24e4ec6](https://github.com/NamesMT/vue-modern-cropper/commit/24e4ec6))

### 🩹 Fixes

- **deps:** Update pnpm to 12.30.1 ([299fb7e](https://github.com/NamesMT/vue-modern-cropper/commit/299fb7e))
- Wait a day before installing new dependency versions ([5985436](https://github.com/NamesMT/vue-modern-cropper/commit/5985436))
- Give every cropper its own default id ([8c2f55f](https://github.com/NamesMT/vue-modern-cropper/commit/8c2f55f))
- Call onaction and other handlers cropperjs has no property for ([51128d1](https://github.com/NamesMT/vue-modern-cropper/commit/51128d1))
- Restore the default when a passThrough option is removed ([7d2fd47](https://github.com/NamesMT/vue-modern-cropper/commit/7d2fd47))
- Fit images loaded while hidden and keep rotations made for the new image ([02b5719](https://github.com/NamesMT/vue-modern-cropper/commit/02b5719))
- Keep shared options and the user's rotation when a passThrough option is removed ([c488600](https://github.com/NamesMT/vue-modern-cropper/commit/c488600))
- Leave the transform to cropperjs unless a fit is configured or the image was turned ([ebad19a](https://github.com/NamesMT/vue-modern-cropper/commit/ebad19a))
- Keep a new image upright when the caller already undid the previous turn ([90c417d](https://github.com/NamesMT/vue-modern-cropper/commit/90c417d))

### 📖 Documentation

- Cover events, fits and full-resolution export, and fix global registration ([8c593db](https://github.com/NamesMT/vue-modern-cropper/commit/8c593db))
- Make the examples pass a strict type-check ([831767c](https://github.com/NamesMT/vue-modern-cropper/commit/831767c))
- Note the empty selection of a cropper mounted hidden ([27011b4](https://github.com/NamesMT/vue-modern-cropper/commit/27011b4))
- State what a hidden cropper and older cropperjs versions cannot fit ([a5d8fbf](https://github.com/NamesMT/vue-modern-cropper/commit/a5d8fbf))
- Say that limits can also stop a manual fit ([b464bdb](https://github.com/NamesMT/vue-modern-cropper/commit/b464bdb))

### 🤖 CI

- Run release tools from the lockfile and pin actions ([8729efc](https://github.com/NamesMT/vue-modern-cropper/commit/8729efc))
- Pin the actions of the other workflows ([fdf0d6f](https://github.com/NamesMT/vue-modern-cropper/commit/fdf0d6f))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.9.1

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v1.9.0...v1.9.1)

### 🩹 Fixes

- Create the cropper when the image appears after mount ([e33f230](https://github.com/NamesMT/vue-modern-cropper/commit/e33f230))
- Accept initialFit and initialCenterSize on the image ([89ae3f1](https://github.com/NamesMT/vue-modern-cropper/commit/89ae3f1))
- Keep the user's crop when the parent re-renders ([1c42ec7](https://github.com/NamesMT/vue-modern-cropper/commit/1c42ec7))
- Release keyboard shortcuts on unmount ([9a28747](https://github.com/NamesMT/vue-modern-cropper/commit/9a28747))
- Restore the 1.8.1 starting selection and never replace a restored crop ([792c6fe](https://github.com/NamesMT/vue-modern-cropper/commit/792c6fe))

### 🤖 CI

- Check npm provenance metadata and support guarded publish-only retries ([978d6c7](https://github.com/NamesMT/vue-modern-cropper/commit/978d6c7))
- Run release checks on pull requests and main with read-only permissions ([29267be](https://github.com/NamesMT/vue-modern-cropper/commit/29267be))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))
- Trung Dang ([@NamesMT](https://github.com/NamesMT))

## v1.9.0

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v1.8.1...v1.9.0)

### 🩹 Fixes

- **release:** Validate canonical versions and order prereleases with semver ([02a7308](https://github.com/NamesMT/vue-modern-cropper/commit/02a7308))
- **release:** Validate notes before pushing the commit and tag atomically ([7d67ec3](https://github.com/NamesMT/vue-modern-cropper/commit/7d67ec3))
- Clean up cropper listeners and make published Vue declarations self-contained ([da5ce1f](https://github.com/NamesMT/vue-modern-cropper/commit/da5ce1f))
- Build the library before packing and patch the Markdown math dependency ([e5afb7e](https://github.com/NamesMT/vue-modern-cropper/commit/e5afb7e))
- Mark GitHub prereleases and publish them to npm next ([5fac7c0](https://github.com/NamesMT/vue-modern-cropper/commit/5fac7c0))

### 📖 Documentation

- Add the working-method, conciseness and user-docs rules ([edca9a7](https://github.com/NamesMT/vue-modern-cropper/commit/edca9a7))
- Add the three-tier docs convention ([5159fa9](https://github.com/NamesMT/vue-modern-cropper/commit/5159fa9))
- **agent:** Canonical section names and order, and the method inline ([b0241ce](https://github.com/NamesMT/vue-modern-cropper/commit/b0241ce))
- **agents:** Bound code-comment length, not just its topic ([239cc67](https://github.com/NamesMT/vue-modern-cropper/commit/239cc67))
- Re-baseline agent docs onto canonical blocks ([a0485b8](https://github.com/NamesMT/vue-modern-cropper/commit/a0485b8))

### 🏡 Chore

- Refresh Vite and Vue and declare the MIT license and style injection ([8cddb80](https://github.com/NamesMT/vue-modern-cropper/commit/8cddb80))

### ✅ Tests

- **release:** Distinguish invalid versions from non-increasing updates ([5d8c11c](https://github.com/NamesMT/vue-modern-cropper/commit/5d8c11c))

### 🤖 CI

- Reuse the exact Pages build on deployment retries ([feed705](https://github.com/NamesMT/vue-modern-cropper/commit/feed705))

### ❤️ Contributors

- Trung Dang ([@NamesMT](https://github.com/NamesMT))
- Codex
- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.8.1

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v1.8.0...v1.8.1)

### 🩹 Fixes

- **lib:** Satisfy eslint in ModernCropper.vue ([8bd1ded](https://github.com/NamesMT/vue-modern-cropper/commit/8bd1ded))

### 📖 Documentation

- Add npm metadata and correct repository URL casing ([6e32099](https://github.com/NamesMT/vue-modern-cropper/commit/6e32099))

### 🏡 Chore

- Build the lib before publishing (prepublishOnly) ([7101d5c](https://github.com/NamesMT/vue-modern-cropper/commit/7101d5c))

### 🤖 CI

- **release:** Dispatch releases by hand and add an AGENTS.md ([72af30f](https://github.com/NamesMT/vue-modern-cropper/commit/72af30f))

### ❤️ Contributors

- NamesMT

## v1.8.0

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v1.7.3...v1.8.0)

### 🩹 Fixes

- Use relative paths (drop deprecated baseUrl) ([e629a5b](https://github.com/NamesMT/vue-modern-cropper/commit/e629a5b))
- Destroy cropper instance on unmount, use useId() for default id ([1f26127](https://github.com/NamesMT/vue-modern-cropper/commit/1f26127))

### 💅 Refactors

- Rename CSS injection helper and lint the lib source ([12f5701](https://github.com/NamesMT/vue-modern-cropper/commit/12f5701))

### 📖 Documentation

- Remove stale "@next" from cropperjs description ([91025dd](https://github.com/NamesMT/vue-modern-cropper/commit/91025dd))
- Remove dead ThemeToggle and template button block ([1c997bb](https://github.com/NamesMT/vue-modern-cropper/commit/1c997bb))

### 🏡 Chore

- Migrate to pnpm 12 ([56b7f3c](https://github.com/NamesMT/vue-modern-cropper/commit/56b7f3c))
- Use import.meta.dirname instead of deprecated __dirname in vite config ([7b00459](https://github.com/NamesMT/vue-modern-cropper/commit/7b00459))

### 🤖 CI

- Use pnpm/action-setup for pnpm 12 ([d1ff04b](https://github.com/NamesMT/vue-modern-cropper/commit/d1ff04b))
- Fix pnpm/node versions (node 22, drop pnpm 8 pin) ([a174bff](https://github.com/NamesMT/vue-modern-cropper/commit/a174bff))
- Bump GitHub Actions to latest majors, Node to 24 ([78c92f6](https://github.com/NamesMT/vue-modern-cropper/commit/78c92f6))
- Standardize workflow action versions and node version ([6e720d4](https://github.com/NamesMT/vue-modern-cropper/commit/6e720d4))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))
- Claude <noreply@anthropic.com>

## v1.7.3

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v1.7.2...v1.7.3)

### 🩹 Fixes

- Full attributes are re-assign upon reactivity ([f36f35e](https://github.com/NamesMT/vue-modern-cropper/commit/f36f35e))

### 📖 Documentation

- Reword the tips a bit ([5023179](https://github.com/NamesMT/vue-modern-cropper/commit/5023179))
- Adjust docs ([90a6825](https://github.com/NamesMT/vue-modern-cropper/commit/90a6825))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.7.2

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v1.7.1...v1.7.2)

### 🩹 Fixes

- Event attributes support ([c7e7c09](https://github.com/NamesMT/vue-modern-cropper/commit/c7e7c09))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.7.1

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v1.7.0...v1.7.1)

### 🩹 Fixes

- `src` reactivity does not work with `cropper-viewer` ([59cd46f](https://github.com/NamesMT/vue-modern-cropper/commit/59cd46f))

### 💅 Refactors

- Minor code movement ([ceec10e](https://github.com/NamesMT/vue-modern-cropper/commit/ceec10e))

### 📖 Documentation

- Add tutorial to creates a `cropper-viewer` ([eccf764](https://github.com/NamesMT/vue-modern-cropper/commit/eccf764))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.7.0

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v1.6.10...v1.7.0)

### 🚀 Enhancements

- Fallback to `pixelData` when user sets an empty `src` ([40caf74](https://github.com/NamesMT/vue-modern-cropper/commit/40caf74))

### 🏡 Chore

- Update deps ([be6603b](https://github.com/NamesMT/vue-modern-cropper/commit/be6603b))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.6.10

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v1.6.9...v1.6.10)

### 🏡 Chore

- Update deps ([a784a56](https://github.com/NamesMT/vue-modern-cropper/commit/a784a56))
- `useTemplateRef` and document href ([7287ef1](https://github.com/NamesMT/vue-modern-cropper/commit/7287ef1))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.6.9

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v1.0.0...v1.6.9)

### 📖 Documentation

- Update README ([2907d31](https://github.com/NamesMT/vue-modern-cropper/commit/2907d31))

### 🏡 Chore

- Bump the package version just for fun ([bc0f8be](https://github.com/NamesMT/vue-modern-cropper/commit/bc0f8be))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.0.0

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v0.2.12...v1.0.0)

### 🏡 Chore

- Housekeeping ([f88430e](https://github.com/NamesMT/vue-modern-cropper/commit/f88430e))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v0.2.12

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v0.2.11...v0.2.12)

### 🏡 Chore

- Housekeeping ([c35d859](https://github.com/NamesMT/vue-modern-cropper/commit/c35d859))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))

## v0.2.11

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v0.2.10...v0.2.11)

## v0.2.10

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v0.2.9...v0.2.10)

### 💅 Refactors

- Remove unnecessary nextTick ([8537ebb](https://github.com/NamesMT/vue-modern-cropper/commit/8537ebb))

### 📖 Documentation

- **README:** Note for client-only render ([eb3d187](https://github.com/NamesMT/vue-modern-cropper/commit/eb3d187))

### 🏡 Chore

- No longer referrence @`next` tag ([06e622c](https://github.com/NamesMT/vue-modern-cropper/commit/06e622c))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))

## v0.2.9

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v0.2.8...v0.2.9)

### 📖 Documentation

- **README:** Note for manually installing `cropperjs` ([d6e863e](https://github.com/NamesMT/vue-modern-cropper/commit/d6e863e))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))

## v0.2.8

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v0.2.7...v0.2.8)

### 🩹 Fixes

- **docs:** Components auto import dir ([a11c746](https://github.com/NamesMT/vue-modern-cropper/commit/a11c746))

### 🏡 Chore

- Update deps ([a23525c](https://github.com/NamesMT/vue-modern-cropper/commit/a23525c))
- Mark `cropperjs` as peerDep and should not bundle ([4447dc0](https://github.com/NamesMT/vue-modern-cropper/commit/4447dc0))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))

## v0.2.7

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v0.2.6...v0.2.7)

### 🩹 Fixes

- Bad outDir ([3573f73](https://github.com/NamesMT/vue-modern-cropper/commit/3573f73))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))

## v0.2.6

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v0.2.5...v0.2.6)

### 🚀 Enhancements

- Lower the unexpected audio volume, sorry... ([7c43c2f](https://github.com/NamesMT/vue-modern-cropper/commit/7c43c2f))
- Add `resetOnInitialAttributes` prop ([cc7171e](https://github.com/NamesMT/vue-modern-cropper/commit/cc7171e))

### 🩹 Fixes

- Defer the `src` assign to onCropperMounted hook to ensure consistency ([425a8ce](https://github.com/NamesMT/vue-modern-cropper/commit/425a8ce))
- **tsconfig:** Correct `outDir` ([988374f](https://github.com/NamesMT/vue-modern-cropper/commit/988374f))

### 💅 Refactors

- Src => docs ([4a1c025](https://github.com/NamesMT/vue-modern-cropper/commit/4a1c025))
- Packages => lib ([0aab288](https://github.com/NamesMT/vue-modern-cropper/commit/0aab288))

### 📖 Documentation

- Update footer & icons usage ([f1c766d](https://github.com/NamesMT/vue-modern-cropper/commit/f1c766d))
- Fix `async` missing ([7cde1db](https://github.com/NamesMT/vue-modern-cropper/commit/7cde1db))

### 🏡 Chore

- Update deps, set packageManager ([5078948](https://github.com/NamesMT/vue-modern-cropper/commit/5078948))
- Update deps ([555d172](https://github.com/NamesMT/vue-modern-cropper/commit/555d172))
- Remove `.prettierrc` ([68fc4e8](https://github.com/NamesMT/vue-modern-cropper/commit/68fc4e8))
- Update deps ([8c8de34](https://github.com/NamesMT/vue-modern-cropper/commit/8c8de34))

### ❤️ Contributors

- Trung <trung.dangquoc@gameloft.com>
- NamesMT ([@NamesMT](http://github.com/NamesMT))

## v0.2.5

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v0.2.3...v0.2.5)

### 📦 Build

- Fix vue-tsc@2 d.ts incompatible error on client ([89e9a8f](https://github.com/NamesMT/vue-modern-cropper/commit/89e9a8f))

### 🏡 Chore

- Update LICENSE format ([1201572](https://github.com/NamesMT/vue-modern-cropper/commit/1201572))
- Minor remove unnecessary line ([e19352c](https://github.com/NamesMT/vue-modern-cropper/commit/e19352c))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))

## v0.2.3

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v0.2.2...v0.2.3)

### 🚀 Enhancements

- Call reset on initial attribute set ([063ba01](https://github.com/NamesMT/vue-modern-cropper/commit/063ba01))

### 🩹 Fixes

- Transform camelCase to kebab-case ([df0cafd](https://github.com/NamesMT/vue-modern-cropper/commit/df0cafd))

### 📦 Build

- Fix inconsistent tsconfig for build and dev ([95bd1c9](https://github.com/NamesMT/vue-modern-cropper/commit/95bd1c9))

### 🏡 Chore

- Relaxes `cropperjs` version selector ([ba2962b](https://github.com/NamesMT/vue-modern-cropper/commit/ba2962b))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))

## v0.2.2

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v0.2.1...v0.2.2)

### 🩹 Fixes

- Wrong class name used ([6835642](https://github.com/NamesMT/vue-modern-cropper/commit/6835642))

### 📖 Documentation

- Make the title color consistent ([e2bf18c](https://github.com/NamesMT/vue-modern-cropper/commit/e2bf18c))

### 🏡 Chore

- Docs build deploy workflow ([e0e228d](https://github.com/NamesMT/vue-modern-cropper/commit/e0e228d))
- Delete old static workflow ([0bd9bce](https://github.com/NamesMT/vue-modern-cropper/commit/0bd9bce))
- Remove `docs` directory ([f3668a2](https://github.com/NamesMT/vue-modern-cropper/commit/f3668a2))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))
- Trung Dang ([@NamesMT](http://github.com/NamesMT))

## v0.2.1

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v0.2.0...v0.2.1)

### 🚀 Enhancements

- Add default export ([efad7d9](https://github.com/NamesMT/vue-modern-cropper/commit/efad7d9))

### 📦 Build

- Fix missing declaration ([ad8c254](https://github.com/NamesMT/vue-modern-cropper/commit/ad8c254))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))

## v0.2.0

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v0.1.4...v0.2.0)

### 🎨 Styles

- ⚠️  Change css naming convention ([f977e8b](https://github.com/NamesMT/vue-modern-cropper/commit/f977e8b))

#### ⚠️ Breaking Changes

- ⚠️  Change css naming convention ([f977e8b](https://github.com/NamesMT/vue-modern-cropper/commit/f977e8b))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))

## v0.1.4

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v0.1.3...v0.1.4)

### 🚀 Enhancements

- **docs:** Add some real logging ([6180a13](https://github.com/NamesMT/vue-modern-cropper/commit/6180a13))
- Introduce passThrough prop ([3e123bb](https://github.com/NamesMT/vue-modern-cropper/commit/3e123bb))

### 🩹 Fixes

- Dev vite trying to import 'vue-modern-cropper' ([c4659bf](https://github.com/NamesMT/vue-modern-cropper/commit/c4659bf))
- Reactivity lost on direct access to cropperKeys ([284364a](https://github.com/NamesMT/vue-modern-cropper/commit/284364a))

### 📖 Documentation

- Update docs :D ([53b92aa](https://github.com/NamesMT/vue-modern-cropper/commit/53b92aa))
- Update to latest status :) ([7c4d2a2](https://github.com/NamesMT/vue-modern-cropper/commit/7c4d2a2))
- Update assets ([e3514b0](https://github.com/NamesMT/vue-modern-cropper/commit/e3514b0))

### 🏡 Chore

- Setup `@antfu/eslint-config` ([fcb66de](https://github.com/NamesMT/vue-modern-cropper/commit/fcb66de))
- Update toolchain deps major ([e893937](https://github.com/NamesMT/vue-modern-cropper/commit/e893937))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))

## v0.1.3

[compare changes](https://github.com/NamesMT/vue-modern-cropper/compare/v0.1.2...v0.1.3)

### 🚀 Enhancements

- Add Nuxt hyperlink + style ([f7f0969](https://github.com/NamesMT/vue-modern-cropper/commit/f7f0969))

### 🩹 Fixes

- Remove unintended logging in prod ([96150d1](https://github.com/NamesMT/vue-modern-cropper/commit/96150d1))
- Css was not included in component ([ddd1705](https://github.com/NamesMT/vue-modern-cropper/commit/ddd1705))

### 🏡 Chore

- Add release script ([fe8c097](https://github.com/NamesMT/vue-modern-cropper/commit/fe8c097))
- Add prerelease script ([99e387a](https://github.com/NamesMT/vue-modern-cropper/commit/99e387a))
- Pnpm enable-pre-post-script ([1e08b5e](https://github.com/NamesMT/vue-modern-cropper/commit/1e08b5e))

### 🎨 Styles

- Lint fixes ([22a5e07](https://github.com/NamesMT/vue-modern-cropper/commit/22a5e07))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))

## 0.0.1 (2023-08-23)


### Features

* first commit ([cb2cead](https://github.com/NamesMT/vue-modern-cropper/commit/cb2cead6930a9537a6888bde354d776e65133dec))
