import type { App, Component } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, onMounted, reactive, ref, shallowRef } from 'vue'
import ModernCropper from '../lib/ModernCropper.vue'

type CropperInstance = InstanceType<typeof ModernCropper>

// Let watchers, cropperjs' own ticks and the wrapper's deferred centring all run.
const settle = () => new Promise(resolve => setTimeout(resolve, 20))

let apps: App[] = []
const errors: unknown[] = []

function mount(props: Record<string, any>, component: Component = ModernCropper, onParentMounted?: (cropper?: CropperInstance) => void) {
  const cropper = shallowRef<CropperInstance>()
  const app = createApp({
    setup() {
      onMounted(() => onParentMounted?.(cropper.value))
      return () => h(component, { ref: cropper, ...props })
    },
  })
  app.config.errorHandler = error => errors.push(error)
  app.mount(document.body.appendChild(document.createElement('div')))
  apps.push(app)
  return { app, cropper }
}

beforeEach(() => {
  // jsdom never loads images: report every image as a loaded 1200x800 photo.
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
  vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(1200)
  vi.spyOn(HTMLImageElement.prototype, 'naturalHeight', 'get').mockReturnValue(800)
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  apps.forEach(app => app.unmount())
  apps = []
  errors.length = 0
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('creating the cropper', () => {
  it('is ready in the parent\'s onMounted', () => {
    const readyOnMounted = vi.fn()
    mount({ src: '/a.jpg' }, undefined, cropper => readyOnMounted(cropper?.cropperMounted))
    expect(readyOnMounted).toHaveBeenCalledWith(true)
  })

  it('waits for the image when the template renders after onMounted, as Nuxt client components do', async () => {
    const sfc = ModernCropper as any
    const deferred = {
      ...sfc,
      setup(props: any, context: any) {
        const mounted = ref(false)
        onMounted(() => { mounted.value = true })
        return Object.assign(sfc.setup(props, context), { mounted })
      },
      render(...args: any[]) {
        return (this as any).$.setupState.mounted ? sfc.render.apply(this, args) : h('div')
      },
    }
    const props = reactive({ src: '/a.jpg' })
    const hook = vi.fn()
    const { app } = mount(props, deferred, cropper => cropper!.onCropperMounted(hook))
    await settle()

    expect(errors).toEqual([])
    expect(document.querySelectorAll('cropper-canvas')).toHaveLength(1)
    expect(hook).toHaveBeenCalledOnce()

    const image = document.querySelector('cropper-image')!
    expect(image.getAttribute('src')).toBe('/a.jpg')
    props.src = '/b.jpg'
    await settle()
    expect(image.getAttribute('src')).toBe('/b.jpg')

    // The prop watchers start late here, but must still stop with the component.
    app.unmount()
    props.src = '/c.jpg'
    await settle()
    expect(image.getAttribute('src')).toBe('/b.jpg')
  })
})

describe('passThrough', () => {
  it.each(['initialFit', 'initialCenterSize'])('accepts %s on the image and keeps applying later options', async (name) => {
    mount({ src: '/a.jpg', passThrough: {
      image: { attributes: { [name]: 'cover' } },
      selection: { attributes: { id: 'applied-after-image' } },
    } })
    await settle()
    expect(errors).toEqual([])
    expect(document.querySelector('#applied-after-image')).not.toBeNull()
  })

  it.each([
    ['initialCoverage', 0.8, 0.5],
    ['initial-coverage', 0.8, 0.5],
    ['initialCoverage', '0.8', '0.5'],
    ['initialAspectRatio', Number.NaN, 2],
    ['initialAspectRatio', null, 2],
  ])('resets the selection when %s changes from %s, not on every render', async (name, value, changed) => {
    const passThrough = (value: unknown) => ({ selection: { attributes: { [name]: value } } })
    const props = reactive({ src: '/a.jpg', passThrough: passThrough(value) })
    const { cropper } = mount(props)
    await settle()
    const reset = vi.spyOn(cropper.value!.selection!, '$reset')

    props.passThrough = passThrough(value)
    await nextTick()
    expect(reset).not.toHaveBeenCalled()

    props.passThrough = passThrough(changed)
    await nextTick()
    expect(reset).toHaveBeenCalledOnce()
  })

  it.each(['src first', 'passThrough first'])('resets the crop for a new src when initial values are passed inline (%s)', async (order) => {
    const src = ref('/a.jpg')
    const renders = ref(0)
    const cropper = shallowRef<CropperInstance>()
    const inline = () => ({ selection: { attributes: { initialCoverage: 0.8 } } })
    mount({}, () => {
      void renders.value
      return h(ModernCropper, order === 'src first'
        ? { ref: cropper, src: src.value, passThrough: inline() }
        : { ref: cropper, passThrough: inline(), src: src.value })
    })
    await settle()
    const reset = vi.spyOn(cropper.value!.selection!, '$reset')

    src.value = '/b.jpg'
    await settle()
    expect(reset).toHaveBeenCalledOnce()

    renders.value++
    await settle()
    expect(reset).toHaveBeenCalledOnce()
  })

  it('replaces an event handler that has the same source text', async () => {
    const calls: string[] = []
    const handler = (name: string) => () => calls.push(name)
    const props = reactive({ src: '/a.jpg', passThrough: { selection: { attributes: { onchange: handler('first') } } } })
    const { cropper } = mount(props)
    await settle()
    props.passThrough = { selection: { attributes: { onchange: handler('second') } } }
    await nextTick()
    calls.length = 0
    cropper.value!.selection!.dispatchEvent(new Event('change'))
    expect(calls).toEqual(['second'])
  })
})

it('releases the arrow keys on unmount when keyboard is on', async () => {
  const { app } = mount({ src: '/a.jpg', passThrough: { selection: { attributes: { keyboard: true } } } })
  await settle()
  const press = () => {
    const event = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
    document.dispatchEvent(event)
    return event.defaultPrevented
  }
  expect(press()).toBe(true)
  app.unmount()
  await settle()
  expect(press()).toBe(false)
})
