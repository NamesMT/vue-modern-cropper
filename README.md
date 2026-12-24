# Vue Modern Cropper

[![NPM][npmBadge]][npmUrl]
[![Minzip Package][bundlePhobiaBadge]][bundlePhobiaUrl]
[![NPM Download][npmDtBadge]][npmDtUrl]

[npmBadge]: https://img.shields.io/npm/v/vue-modern-cropper.svg?maxAge=2592000
[npmUrl]: https://www.npmjs.com/package/vue-modern-cropper
[npmDtBadge]: https://img.shields.io/npm/dt/vue-modern-cropper.svg
[npmDtUrl]: https://www.npmjs.com/package/vue-modern-cropper
[bundlePhobiaBadge]: https://img.shields.io/bundlephobia/minzip/vue-modern-cropper
[bundlePhobiaUrl]: https://bundlephobia.com/package/vue-modern-cropper@latest

> It's mid 2024, I've been searching, installing, and trying all, everything, but I can't find a maintained/bug-free, easy to use cropper component library for Vue -- (╯°□°)╯︵ ┻━┻  
So I created this.

> Power-packed wrapper over cropperjs

## Table of Contents

<details>

<summary>TOC</summary>

- [Vue Modern Cropper](#vue-modern-cropper)
  - [Table of Contents](#table-of-contents)
  - [NOTE!!](#note)
  - [Features](#features)
  - [Usage](#usage)
    - [Install](#install)
    - [Use](#use)
    - [Events](#events)
    - [Export the crop](#export-the-crop)
    - [Fit the image](#fit-the-image)
    - [Change options](#change-options)
  - [Releasing](#releasing)
  - [License](#license)

</details>

## NOTE!!
`vue-modern-cropper` is a small wrapper over `cropperjs` (v2), improving ease of use and DX, while still preversing it's full customizability power, you can check it's documentation [HERE](https://fengyuanchen.github.io/cropperjs/)

At its current state, `cropperjs` is not SSR-friendly, though, even if it's SSR-able, I think it would be better to render it client-only to avoid overhead on the server, so remember to wrap/mark the component as `ClientOnly` if your project have SSR-enabled.

Feel free to submit PRs to improve DX even more 😘.

## Features
+ 🔥 Import and use, typed component with discriminated union support

## Usage
### Install
```sh
pnpm add vue-modern-cropper cropperjs@^2 vue@^3.5
```

### Use
<!-- eslint-skip -->
```ts
// Register it globally
import { ModernCropper } from 'vue-modern-cropper'
createApp(App).component('ModernCropper', ModernCropper).mount('#app')

/* SomeComponent.vue */
// Or you could import it locally
import { ModernCropper } from 'vue-modern-cropper'

// Use InstanceType to infer the exposed props
const cropper = ref<InstanceType<typeof ModernCropper>>()
// Or better, use `useTemplateRef` (vue 3.5+)
// const cropper = useTemplateRef('cropper')

onMounted(async () => {
  // remember to await nextTick if you use Nuxt (Nuxt client-component caveat)
  await nextTick()

  // Use onCropperMounted to execute hooks as soon as the cropper APIs is available
  cropper.value!.onCropperMounted(({ cropper, image, canvas, selection, selections }) => {
    selection.addEventListener('change', event => console.log('selected:', (event as CustomEvent).detail))
  })

  // Or access them directly through the ref, you need to make sure they are available though
  if (cropper.value?.cropperMounted)
    console.log(cropper.value.cropper)
})

... // Somewhere in the <template>:
<ModernCropper
  ref="cropper"
  class="w-80 h-40"
  :src="imgSrc"
  @ready="({ image, selection }) => console.log('loaded and fitted')"
  @error="error => console.error(error.message)"
  :pass-through="{
    cropper: { constructOptions: undefined },
    image: { attributes: { class: 'blur' } },
    canvas: { attributes: { background: false } },
    selection: { attributes: { id: 'cropper-selection-86' } },
    selections: { attributes: undefined },
  }"
/>

// Tips: to use custom cropper components without setting `isCustomElement` config:
<component 
  v-if="cropper?.cropperMounted" 
  :is="h('cropper-viewer', { selection: '#cropper-selection-86' })"
/>
...

```

### Events
| event | payload | when |
| --- | --- | --- |
| `ready` | `{ cropper, image, canvas, selection, selections }` | the image of a new `src` is loaded, and fitted if the cropper is visible; the place to restore a saved crop |
| `error` | `Error` | the image failed to load; set another `src` to recover |

An empty `src` emits neither.

### Export the crop
`selection.$toCanvas()` exports at the size shown on screen. Divide by the image's scale to export at its full resolution:

```ts
async function exportCrop() {
  if (!cropper.value?.cropperMounted)
    return
  const { image, selection } = cropper.value
  const scale = Math.hypot(...image.$getTransform().slice(0, 2))
  return selection.$toCanvas({ width: Math.round(selection.width / scale) })
}
```

`$toCanvas()` rejects when the image failed to load. With `initialFit: 'fill'`, the image is stretched and so is the export.

### Fit the image
Each new `src` starts unrotated and centered, with `contain` unless you pass another fit. `initialFit` needs `cropperjs` 2.2 or later; before that, pass `initialCenterSize`, which has no `fill` or `scale-down`. Avoid `cropperjs` 2.3.0: it does not fit images at all.

```vue
<ModernCropper :src="imgSrc" :pass-through="{ image: { attributes: { initialFit: 'cover' } } }" />
```

`initialFit` accepts `contain`, `cover`, `fill`, `none` (original size) and `scale-down` (`contain`, but never enlarged).

Rotations made before changing `src` are dropped once an image has loaded. Rotate afterwards: while the new image loads to have it fitted rotated, or in `@ready` to keep its size.

An image cannot be measured while the cropper has `display: none`, or while a transition resizes or scales it. Hide the cropper with `visibility: hidden` or cover it instead. Otherwise, fit the image once the cropper is fully shown; this drops rotation and zoom, and may not fit or center the image if you limit it with `minFit`, `maxFit`, `minInset` or `maxInset`:

```ts
image.$resetTransform().$center('contain') // or your `initialFit`
```

A cropper that mounts with `display: none` also starts with an empty selection. Set one with `selection.$change(x, y, width, height)`.

### Change options
Removing a `passThrough` option, or setting it to `undefined`, restores its default. The position and size of the selection, and `initial*` options, stay as they are.

## Releasing

Run `pnpm install` before checking a version locally. Use a higher SemVer without a leading `v` or build metadata. For example, `1.0.0-rc.10` follows `1.0.0-rc.2`.

Prereleases are marked on GitHub and published to npm under `next`, leaving `latest` unchanged.

If npm publication fails after the GitHub release, check npm for the exact version and any pending approvals. Once you confirm the upload failed, dispatch **Release** on `main` with the same version and **publish-only**. Select **dry-run** as well to check the retry without uploading. Only the release workflow and repository URL may differ from the tag.

Releases are version-first and manual. Run **Actions → Release → Run workflow** with the version
to ship (`.github/workflows/release.yml`): it checks the version, lints, builds, lets changelogen
bump `package.json` and write `CHANGELOG.md`, creates the release commit and the `v<version>` tag,
pushes both, creates the GitHub release, and publishes to npm with provenance over OIDC trusted
publishing. Set `dry-run` to stop before the push, release and publish. A pushed tag on its own
publishes nothing — there is deliberately no tag-triggered publish workflow.

Local helpers:

```sh
pnpm run release:check 1.9.0   # validate a version against package.json
pnpm run release:preview       # print the changelog the next release would get
```

First-time setup: publish the package once by hand, then on npmjs.com open the package →
Settings → Trusted Publisher and add this repository with the workflow filename `release.yml`
(npm only offers a trusted publisher for a package that already exists).

## License

MIT [@NamesMT](https://github.com/NamesMT)
