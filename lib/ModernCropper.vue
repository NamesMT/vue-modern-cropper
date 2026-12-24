<script setup lang="ts">
import type { CropperOptions } from 'cropperjs'
import Cropper, { multiplyMatrices } from 'cropperjs'
import { getCurrentScope, nextTick, onMounted, onUnmounted, onWatcherCleanup, reactive, ref, toRefs, useId, useTemplateRef, watch } from 'vue'

/**
 * Events of cropperjs that DOM elements have no `on*` property for
 */
export interface CropperEventHandlers {
  onaction?: (event: CustomEvent) => any
  onactionstart?: (event: CustomEvent) => any
  onactionmove?: (event: CustomEvent) => any
  onactionend?: (event: CustomEvent) => any
  ontransform?: (event: CustomEvent) => any
}

export interface PassThroughOptions {
  /**
   * The `new Cropper()` class construction
   */
  cropper?: { constructOptions?: CropperOptions }

  /**
   * The cropper-image element
   */
  image?: { attributes?: Partial<ReturnType<Cropper['getCropperImage']> & { class: string } & CropperEventHandlers> }

  /**
   * The cropper-canvas element
   */
  canvas?: { attributes?: Partial<ReturnType<Cropper['getCropperCanvas']> & { class: string } & CropperEventHandlers> }

  /**
   * The (first) cropper-selection element
   */
  selection?: { attributes?: Partial<ReturnType<Cropper['getCropperSelection']> & { class: string } & CropperEventHandlers> }

  /**
   * All cropper-selection elements
   */
  selections?: { attributes?: Partial<ReturnType<Cropper['getCropperSelection']> & { class: string } & CropperEventHandlers> }
}

const {
  id,
  src = '',
  crossorigin = 'anonymous',

  resetOnInitialAttributes = true,
  useEventListeners = false,

  passThrough,
} = defineProps<{
  id?: string
  src?: string
  crossorigin?: 'anonymous' | 'use-credentials'

  /**
   * Automatically call $reset() on initial attributes changes
   * @default true
   */
  resetOnInitialAttributes?: boolean
  /**
   * Use event listeners instead of direct property assignment for event attributes (onchange etc)
   *
   * Events without such a property (onaction etc) always use event listeners
   * @default false
   */
  useEventListeners?: boolean

  passThrough?: PassThroughOptions
}>()

const emit = defineEmits<{
  /**
   * The image of a new `src` is loaded and fitted, and the initial selection is set
   */
  ready: [cropperKeys: MountedCropperKeys]
  /**
   * The image failed to load
   */
  error: [error: Error]
}>()

// Not a default in `defineProps`: those are evaluated once on import, so instances would share the id
const fallbackId = `ModernCropper${useId()}`

function sleep(milliseconds: number): Promise<void> {
  return new Promise((resolve) => { setTimeout(resolve, milliseconds) })
}

const identityMatrix = [1, 0, 0, 1, 0, 0]

const pixelData = 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs='

const sourceImage = useTemplateRef<HTMLImageElement>('sourceImage')
const cropper = ref<Cropper>()
const image = ref<ReturnType<Cropper['getCropperImage']>>()
const canvas = ref<ReturnType<Cropper['getCropperCanvas']>>()
const selection = ref<ReturnType<Cropper['getCropperSelection']>>()
const selections = ref<ReturnType<Cropper['getCropperSelections']>>()

const cropperKeys = reactive({
  cropper,
  image,
  canvas,
  selection,
  selections,
})

type MountedCropperKeys = { [K in keyof typeof cropperKeys]: NonNullable<typeof cropperKeys[K]> }
type CropperHook = (cropperKeys: MountedCropperKeys) => any
function callHook(hook: CropperHook) {
  hook(cropperKeys as MountedCropperKeys)
}

let hooksList: Array<CropperHook> = []
const cropperMounted = ref<boolean>(false)
function onCropperMounted(hook: CropperHook) {
  if (cropperMounted.value)
    callHook(hook)
  else
    hooksList.push(hook)
}

const scope = getCurrentScope()!
async function createCropper() {
  // Let the placeholder load first: cropperjs sizes the selection from whatever it can measure right away
  await nextTick()

  if (!sourceImage.value || cropper.value)
    return

  cropper.value = new Cropper(sourceImage.value, passThrough?.cropper?.constructOptions)
  image.value = cropper.value.getCropperImage()
  canvas.value = cropper.value.getCropperCanvas()
  selection.value = cropper.value.getCropperSelection()
  selections.value = cropper.value.getCropperSelections()

  cropperMounted.value = true
  // Keeps watchers created by hooks tied to this component when we get here outside of `onMounted`
  scope.run(() => hooksList.forEach(callHook))
  hooksList = []
}

onMounted(createCropper)
// Nuxt client components render the template after `onMounted` while hydrating
watch(sourceImage, createCropper, { flush: 'post' })

onUnmounted(() => {
  // cropperjs keeps its document keydown listener until `keyboard` is turned off
  cropper.value?.getCropperSelections()?.forEach((selection) => { selection.keyboard = false })
  cropper.value?.destroy()
})

// Trails `src` until all watchers have seen a change, whichever order they run in
let settledSrc = src

// process top-level props (i.e: src, crossorigin)
onCropperMounted(({ image, canvas }) => {
  watch(() => crossorigin, (value) => {
    image.$image.crossOrigin = value
  }, { immediate: true })

  // One object per `src`, so that a late callback can tell it was replaced
  let request: { loaded: boolean, observer?: ResizeObserver } = { loaded: false }
  let hasShownImage = false
  // The transform that belongs to the previous image. What the caller adds to it is meant for the new one.
  let previousTransform = identityMatrix
  // The last fit without any turn: a hidden canvas cannot be measured, so its new image starts from this
  let lastFit = identityMatrix

  // Capture listeners run before the one of cropperjs, which centers the image with its configured fit but on top
  // of the current transform.
  image.$image.addEventListener('load', async () => {
    if (request.loaded)
      return
    const current = request
    current.loaded = true
    hasShownImage ||= !!src

    let turn = _getTurn(_getChange(previousTransform, image.$getTransform()))
    const isFitted = _hasSize(canvas)
    _replaceTransform(image, isFitted ? turn : multiplyMatrices(lastFit, turn))

    await sleep(0)
    if (current !== request)
      return
    // `$ready()` callbacks run between these timeouts, so only now is this the plain fit
    const plainFit = image.$getTransform()
    if (isFitted && String(turn) === String(identityMatrix))
      lastFit = plainFit

    await sleep(0)
    if (current !== request)
      return
    if (isFitted) {
      _centerAgain(image)
    }
    else {
      turn = _getTurn(_getChange(lastFit, image.$getTransform()))
      if (_hasSize(canvas))
        _fitImage(image, turn)
      else
        current.observer = _fitOnceVisible(image, canvas, turn)
    }

    if (src)
      emit('ready', cropperKeys as MountedCropperKeys)
  }, { capture: true })

  image.$image.addEventListener('error', () => {
    if (request.loaded)
      previousTransform = image.$getTransform()
    request.loaded = false
    emit('error', new Error('Failed to load the image source'))
  })

  // Watch src and replace
  watch(() => src, (newSrc) => {
    nextTick(() => { settledSrc = newSrc })

    if (!newSrc)
      console.warn(`[ModernCropper]: 'src' is empty, will fallback to pixel data to avoid error fetch.`)
    const _newSrc = newSrc || pixelData

    if (hasShownImage)
      previousTransform = image.$getTransform()
    const current = request = { loaded: false }
    onWatcherCleanup(() => (current as typeof request).observer?.disconnect())
    image.setAttribute('src', _newSrc)

    // Optional but nice to have, also change `src` of the original <img> element
    sourceImage.value?.setAttribute('src', _newSrc)
  }, { immediate: true })
})

// process passThrough options
onCropperMounted(({ image, canvas, selection, selections }) => {
  _watchPassThrough(image, () => passThrough?.image)
  _watchPassThrough(canvas, () => passThrough?.canvas)
  _watchPassThrough(selection, () => passThrough?.selection)
  selections.forEach(selection => _watchPassThrough(selection, () => passThrough?.selections))
})

type DiscriminatedExpose = { onCropperMounted: typeof onCropperMounted }
  & (
    ({ cropperMounted: false } & typeof cropperKeys)
    | ({ cropperMounted: true } & MountedCropperKeys)
  )

defineExpose(reactive({
  ...toRefs(cropperKeys),

  cropperMounted,
  onCropperMounted,
}) as DiscriminatedExpose)

function _hasSize(element: HTMLElement) {
  const { width, height } = element.getBoundingClientRect()
  return width > 0 && height > 0
}

function _getInitialFit(image: MountedCropperKeys['image']) {
  return image.initialCenterSize || image.initialFit
}

// Fits an image that was turned after its first fit. `fill` stretches a turned image along the wrong axes, so it
// must not run twice; `contain` leaves an image that already fills the canvas as it is.
function _centerAgain(image: MountedCropperKeys['image']) {
  const fit = _getInitialFit(image)
  image.$center(fit === 'fill' ? 'contain' : fit)
}

// The matrix that turns `from` into `to` when multiplied onto it
function _getChange([a, b, c, d, e, f]: number[], [a2, b2, c2, d2, e2, f2]: number[]) {
  const determinant = a * d - b * c
  return [
    d * a2 - c * b2,
    a * b2 - b * a2,
    d * c2 - c * d2,
    a * d2 - b * c2,
    d * (e2 - e) - c * (f2 - f),
    a * (f2 - f) - b * (e2 - e),
  ].map(value => value / determinant)
}

function _getScale([a, b, c, d]: number[]) {
  return Math.sqrt(Math.abs(a * d - b * c))
}

// Rotation, flip and skew only: fitting sets the size and position
function _getTurn(change: number[]) {
  const scale = _getScale(change)
  return scale > 0 && Number.isFinite(scale)
    ? [...change.slice(0, 4).map(value => value / scale), 0, 0]
    : identityMatrix
}

function _replaceTransform(image: MountedCropperKeys['image'], matrix: number[]) {
  // The limits (`maxFit` etc) must only judge the fitted image
  Reflect.set(image, '$isReady', false)
  // cropperjs ignores transforms when every kind of them is turned off
  const { translatable } = image
  image.translatable = true
  image.$setTransform(matrix)
  image.translatable = translatable
}

function _fitImage(image: MountedCropperKeys['image'], turn: number[]) {
  _replaceTransform(image, turn)
  image.$center(_getInitialFit(image))
  _centerAgain(image)
  Reflect.set(image, '$isReady', true)
}

function _fitOnceVisible(image: MountedCropperKeys['image'], canvas: MountedCropperKeys['canvas'], turn: number[]) {
  // jsdom has neither layout nor ResizeObserver
  if (!('ResizeObserver' in window))
    return

  const hiddenTransform = image.$getTransform()
  const observer = new ResizeObserver(() => {
    if (!_hasSize(canvas))
      return
    observer.disconnect()

    const change = _getChange(hiddenTransform, image.$getTransform())
    // The caller restored a transform of its own in the meantime
    if (Math.abs(_getScale(change) - 1) > 1e-6)
      return
    _fitImage(image, turn)
    if (String(change) !== String(identityMatrix))
      image.$setTransform(multiplyMatrices(image.$getTransform(), change))
  })
  observer.observe(canvas)
  return observer
}

function _toPropertyName(attribute: string) {
  // cropperjs exposes `initial-coverage` as `initialCoverage`
  return attribute.replaceAll(/-([a-z])/g, (_match, letter: string) => letter.toUpperCase())
}

// The state of the crop, not options: removing these must not move or replace what the user sees
const statefulAttributes = /^(?:x|y|width|height|active|src|style)$|initial|^on/

// Values from before any passThrough option replaced them
const originalValues = new WeakMap<HTMLElement, Map<string, { attribute: string | null, property: unknown }>>()

// What `selection` and `selections` each apply, as both can set the same option of an element
const appliedOptions = new WeakMap<HTMLElement, Record<string, unknown>[]>()

function _rememberOriginal(element: HTMLElement, attribute: string) {
  const originals = originalValues.get(element) ?? new Map()
  originalValues.set(element, originals)
  if (!originals.has(attribute))
    originals.set(attribute, { attribute: element.getAttribute(attribute), property: Reflect.get(element, _toPropertyName(attribute)) })
}

function _restoreOriginal(element: HTMLElement, attribute: string) {
  const original = originalValues.get(element)!.get(attribute)!
  originalValues.get(element)!.delete(attribute)

  if (original.attribute !== null)
    return element.setAttribute(attribute, original.attribute)

  element.removeAttribute(attribute)
  // cropperjs turns a removed string option like `border-radius` into null, which breaks `$toCanvas()`
  const property = _toPropertyName(attribute)
  if (Object.hasOwn(element, property))
    Reflect.set(element, property, original.property)
}

function _watchPassThrough(element: HTMLElement, getOptions: () => { attributes?: Record<string, any> } | undefined) {
  let applied: Record<string, unknown> = {}
  const allApplied = appliedOptions.get(element) ?? []
  appliedOptions.set(element, allApplied)

  watch(getOptions, (options) => {
    const attributes: Record<string, unknown> = {}
    Object.entries(options?.attributes ?? {}).forEach(([attribute, value]) => {
      // Convert camelCase to kebab-case
      if (value !== undefined)
        attributes[attribute.replaceAll(/([a-z])([A-Z])/g, (_match, p1: string, p2: string) => `${p1}-${p2.toLowerCase()}`)] = value
    })

    const image = '$setTransform' in element ? element as MountedCropperKeys['image'] : undefined
    const transform = image?.$getTransform()
    Object.entries(applied).forEach(([attribute, value]) => {
      // Leave a value alone when something else changed it since
      if (attribute in attributes || statefulAttributes.test(attribute) || !_isAttributeApplied(element, attribute, value))
        return
      const other = allApplied.find(options => options !== applied && attribute in options)
      if (other)
        _setElementAttributes(element, { [attribute]: other[attribute] })
      else
        _restoreOriginal(element, attribute)
      // cropperjs refits the image when a limit changes, but lifting one is no reason to drop the user's rotation
      if (image && /^(?:max|min)-(?:fit|inset)$/.test(attribute))
        image.$nextTick(() => image.$setTransform(transform!))
    })
    _setElementAttributes(element, attributes)

    allApplied.splice(0, Infinity, ...allApplied.filter(options => options !== applied), attributes)
    applied = attributes
  }, { deep: true, immediate: true })
}

function _isAttributeApplied(element: HTMLElement, attribute: string, value: unknown) {
  const currentValue = Reflect.get(element, _toPropertyName(attribute)) ?? element.getAttribute(attribute)

  if (currentValue === value)
    return true
  if (value === false || value === null)
    return !element.hasAttribute(attribute)
  // Attributes are strings, but cropperjs converts some to numbers. Handlers must match by identity.
  return typeof value !== 'function' && String(currentValue) === String(value)
}

function _setElementAttributes(element: HTMLElement, attributes: Record<any, any>) {
  let doReset = false

  Object.entries(attributes).forEach(([attribute, value]) => {
    const _attribute = attribute as keyof HTMLElement
    if (!statefulAttributes.test(attribute))
      _rememberOriginal(element, attribute)

    const isInitial = _attribute.includes('initial') && resetOnInitialAttributes
    // A new image starts over from the initial values, a mere re-render keeps the user's crop
    if (isInitial && typeof value === 'number' && src !== settledSrc)
      doReset = true

    if (_isAttributeApplied(element, _attribute, value))
      return

    if (isInitial)
      doReset = true

    if (value === false || value === null)
      return element.removeAttribute(_attribute)

    // Handle event attributes
    if (/^on[a-z]+$/.test(_attribute)) {
      if (useEventListeners || !(_attribute in element)) {
        const event = _attribute.slice(2)
        element.addEventListener(event, value)
        onWatcherCleanup(() => element.removeEventListener(event, value))
      }
      else {
        // @ts-expect-error cannot assign to readonly property
        element[_attribute] = value
        onWatcherCleanup(() => {
          if (element[_attribute] === value)
            Reflect.set(element, _attribute, null)
        })
      }
      return
    }

    element.setAttribute(_attribute, value)
  })

  // Only selections have `$reset`, the image centers itself on load
  if (doReset && '$reset' in element) {
    console.warn(`[ModernCropper]: "initial"-type attribute detected, will call $reset()`)
    // @ts-expect-error $reset don't exist on HTMLElement
    element.$reset()
  }
}
</script>

<template>
  <div class="modern-cropper__wrapper">
    <img ref="sourceImage" :src="pixelData" v-bind="{ id: id ?? fallbackId, crossorigin }">
  </div>
</template>

<style lang="scss">
.modern-cropper__wrapper {
  cropper-canvas {
    width: 100%;
    height: 100%;
  }
}
</style>
