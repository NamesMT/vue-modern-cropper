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
  it('is ready one tick after the parent\'s onMounted, as the README shows', async () => {
    const { cropper } = mount({ src: '/a.jpg' })
    await nextTick()
    expect(cropper.value!.cropperMounted).toBe(true)
  })

  it('gives every instance its own id unless one is passed', async () => {
    mount({}, () => [h(ModernCropper), h(ModernCropper), h(ModernCropper, { id: 'mine' })])
    const [first, second, third] = [...document.querySelectorAll('.modern-cropper__wrapper > img')].map(({ id }) => id)
    expect(first).toMatch(/^ModernCropper./)
    expect(second).toMatch(/^ModernCropper./)
    expect(first).not.toBe(second)
    expect(third).toBe('mine')
  })

  it('imports without a warning', async () => {
    vi.resetModules()
    await import('../lib/ModernCropper.vue')
    expect(console.warn).not.toHaveBeenCalled()
  })

  it('does nothing when unmounted before the first tick', async () => {
    mount({ src: '/a.jpg' }).app.unmount()
    apps = []
    await settle()
    expect(errors).toEqual([])
    expect(document.querySelector('cropper-canvas')).toBeNull()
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

describe('initial selection', () => {
  const box = (cropper: { value?: CropperInstance }) => {
    const { x, y, width, height } = cropper.value!.selection!
    return [x, y, width, height]
  }

  let placeholderLoaded: boolean
  const mountInLayout: typeof mount = (...args) => {
    queueMicrotask(() => { placeholderLoaded = true })
    return mount(...args)
  }

  beforeEach(() => {
    // Mimics Chromium with a 400x400 canvas: the placeholder loads a microtask after rendering, and an
    // image only gets its final box once cropperjs has handled its load.
    placeholderLoaded = false
    const isPlaceholder = (image: Element) => !!image.getAttribute('src')?.startsWith('data:')
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockImplementation(function (this: HTMLImageElement) {
      return !isPlaceholder(this) || placeholderLoaded
    })
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      if (this.tagName !== 'CROPPER-IMAGE' || (this as HTMLElement).style.width)
        return new DOMRect(0, 0, 400, 400)
      return isPlaceholder(this) ? new DOMRect(199.5, 199.5, 1, 1) : new DOMRect(-242, -95, 884, 590)
    })
  })

  it.each(['', '/a.jpg'])('fits the canvas, starting with src "%s"', async (src) => {
    const props = reactive({ src })
    const { cropper } = mountInLayout(props)
    await settle()
    expect(box(cropper)).toEqual([100, 100, 200, 200])
    props.src = '/b.jpg'
    await settle()
    expect(box(cropper)).toEqual([100, 100, 200, 200])
  })

  it('keeps a crop restored when the photo is ready', async () => {
    const { cropper } = mountInLayout({ src: '/a.jpg' }, undefined, cropper =>
      cropper!.onCropperMounted(({ image, selection }) => {
        image.$ready(() => selection.$change(30, 40, 60, 70))
      }))
    await settle()
    expect(box(cropper).slice(2)).toEqual([60, 70])
  })

  it('keeps a crop restored right after mount while the photo is loading', async () => {
    let loaded = false
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockImplementation(function (this: HTMLImageElement) {
      return loaded || (placeholderLoaded && !!this.getAttribute('src')?.startsWith('data:'))
    })
    const { cropper } = mountInLayout({ src: '/a.jpg' })
    await nextTick()
    cropper.value!.selection!.$change(30, 40, 60, 70)
    await settle()
    loaded = true
    cropper.value!.image!.$image.dispatchEvent(new Event('load'))
    await settle()
    expect(box(cropper).slice(2)).toEqual([60, 70])
  })

  it('keeps the user\'s crop when the photo is cleared and set again', async () => {
    const props = reactive({ src: '/a.jpg' })
    const { cropper } = mountInLayout(props)
    await settle()
    cropper.value!.selection!.$change(10, 20, 60, 70)
    for (const src of ['', '/b.jpg']) {
      props.src = src
      await settle()
      expect(box(cropper)).toEqual([10, 20, 60, 70])
    }
  })
})

describe('a loaded image', () => {
  const canvasSize = { width: 400, height: 200 }

  // Lays out the image from its transform, as a browser does (rotations in quarter turns only)
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const { width, height } = canvasSize
      // Nothing in a hidden canvas has a size
      if (this.tagName !== 'CROPPER-IMAGE' || !width)
        return new DOMRect(0, 0, width, height)
      const [a, b, c, d, e, f] = (this as any).$getTransform()
      const imageWidth = Math.abs(1200 * a) + Math.abs(800 * c)
      const imageHeight = Math.abs(1200 * b) + Math.abs(800 * d)
      return new DOMRect(600 + e - imageWidth / 2, 400 + f - imageHeight / 2, imageWidth, imageHeight)
    })
  })

  const load = async (cropper: { value?: CropperInstance }) => {
    cropper.value!.image!.$image.dispatchEvent(new Event('load'))
    await settle()
  }
  const box = (cropper: { value?: CropperInstance }) => {
    const { x, y, width, height } = cropper.value!.image!.getBoundingClientRect()
    return [x, y, width, height].map(value => Math.round(value) + 0)
  }

  it.each([
    [{}, [50, 0, 300, 200]],
    [{ initialFit: 'contain' }, [50, 0, 300, 200]],
    [{ initialFit: 'cover' }, [0, -33, 400, 267]],
    [{ initialCenterSize: 'cover' }, [0, -33, 400, 267]],
    [{ initialFit: 'fill' }, [0, 0, 400, 200]],
    [{ initialFit: 'none' }, [-400, -300, 1200, 800]],
    [{ initialFit: 'none', rotatable: false, scalable: false, skewable: false, translatable: false }, [-400, -300, 1200, 800]],
    [{ initialFit: 'scale-down' }, [50, 0, 300, 200]],
    [{ minFit: 'cover' }, [0, -33, 400, 267]],
  ])('is fitted with %o, also after a rotated one', async (attributes, expected) => {
    const props = reactive({ src: '/a.jpg', passThrough: { image: { attributes } } })
    const { cropper } = mount(props)
    await settle()
    await load(cropper)
    expect(box(cropper)).toEqual(expected)

    cropper.value!.image!.$rotate('90deg').$move(10, 20)
    props.src = '/b.jpg'
    await settle()
    await load(cropper)
    expect(box(cropper)).toEqual(expected)
  })

  const rotate = ({ image }: any) => image.$rotate('90deg')

  it('keeps a rotation made before the first image has loaded, but not for the next one', async () => {
    const props = reactive({ src: '/a.jpg' })
    const { cropper } = mount(props, undefined, cropper => cropper!.onCropperMounted(rotate))
    await settle()
    await load(cropper)
    expect(box(cropper)).toEqual([133, 0, 133, 200])
    props.src = '/b.jpg'
    await settle()
    await load(cropper)
    expect(box(cropper)).toEqual([50, 0, 300, 200])
  })

  it.each([
    [{}, [133, 0, 133, 200]],
    [{ initialFit: 'cover' }, [0, -200, 400, 600]],
  ])('fits again after a rotation in a ready callback with %o, of a cached image too', async (attributes, expected) => {
    const props = reactive({ src: '/a.jpg', passThrough: { image: { attributes } } })
    const { cropper } = mount(props)
    await settle()
    await load(cropper)
    for (const isCached of [true, false]) {
      props.src += '?'
      await nextTick()
      const image = cropper.value!.image!
      const complete = vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(isCached)
      image.$ready(() => rotate({ image }))
      await nextTick()
      complete.mockReturnValue(true)
      await load(cropper)
      expect(box(cropper)).toEqual(expected)
    }
  })

  describe('in a canvas that cannot be measured', () => {
    const show = () => Object.assign(canvasSize, { width: 400, height: 200 })
    const hide = () => Object.assign(canvasSize, { width: 0, height: 0 })
    afterEach(show)

    const mountThenHide = async (edit: (image: any) => void, attributes = {}) => {
      const props = reactive<Record<string, any>>({ src: '/a.jpg', passThrough: { image: { attributes } } })
      const mounted = mount(props)
      await settle()
      await load(mounted.cropper)
      edit(mounted.cropper.value!.image!)
      hide()
      props.src = '/b.jpg'
      await settle()
      return mounted
    }

    // A transition may show the image halfway, with sizes that cannot be corrected for
    it.each(['hidden', 'visible'])('never moves an image of the same size (%s)', async (visibility) => {
      const { cropper } = await mountThenHide(() => {})
      if (visibility === 'visible')
        show()
      const image = cropper.value!.image!
      const before = image.$getTransform()
      const matrices: number[][] = []
      image.addEventListener('transform', event => matrices.push((event as CustomEvent).detail.matrix))
      await load(cropper)
      expect(matrices.length).toBeGreaterThan(0)
      matrices.forEach(matrix => expect(matrix).toEqual(before))
    })

    it.each([
      ['a rotation', (image: any) => image.$rotate('90deg')],
      ['a flip', (image: any) => image.$scale(-1, 1)],
      ['a half turn', (image: any) => image.$rotate('180deg')],
      ['a flip and rotation', (image: any) => image.$scale(1, -1).$rotate('30deg')],
    ])('drops only %s', async (_name, edit) => {
      const { cropper } = await mountThenHide(edit)
      await load(cropper)
      show()
      expect(box(cropper)).toEqual([50, 0, 300, 200])
      const [a, b, c, d] = cropper.value!.image!.$getTransform().map(value => Math.round(value * 1000) / 1000 + 0)
      expect([a, b, c, d]).toEqual([0.25, 0, 0, 0.25])
    })

    it.each([
      [{}, [50, 0, 300, 200]],
      [{ initialFit: 'cover' }, [0, -33, 400, 267]],
      [{ initialFit: 'fill' }, [0, 0, 400, 200]],
      [{ initialFit: 'none' }, [-400, -300, 1200, 800]],
    ])('is fitted with %o when a ready callback shows it', async (attributes, expected) => {
      const { cropper } = await mountThenHide(image => image.$rotate('90deg').$zoom(0.5), attributes)
      const loaded = load(cropper)
      show()
      await loaded
      expect(box(cropper)).toEqual(expected)
    })
  })

  const quarterTurn = [(image: any) => image.$rotate('90deg'), (image: any) => image.$rotate('-90deg')]
  it.each([
    ['a reset', {}, [quarterTurn[0], (image: any) => image.$resetTransform()], [50, 0, 300, 200]],
    ['a reset', { initialFit: 'cover' }, [quarterTurn[0], (image: any) => image.$resetTransform()], [0, -33, 400, 267]],
    ['a reset', { initialFit: 'fill' }, [quarterTurn[0], (image: any) => image.$resetTransform()], [0, 0, 400, 200]],
    ['turning back', {}, quarterTurn, [50, 0, 300, 200]],
    ['turning back', { initialFit: 'fill' }, quarterTurn, [0, 0, 400, 200]],
    ['turning back', {}, [(image: any) => image.$rotate('33deg'), (image: any) => image.$rotate('-33deg')], [50, 0, 300, 200]],
    ['flipping back', {}, [(image: any) => image.$scale(-1, 1), (image: any) => image.$scale(-1, 1)], [50, 0, 300, 200]],
  ])('is upright after %s while it loads, with %o', async (_name, attributes, [edit, undo], expected) => {
    const props = reactive({ src: '/a.jpg', passThrough: { image: { attributes } } })
    const { cropper } = mount(props)
    await settle()
    await load(cropper)
    const image = cropper.value!.image!
    edit!(image)
    props.src = '/b.jpg'
    await nextTick()
    undo!(image)
    await load(cropper)
    expect(box(cropper)).toEqual(expected)
    const [a, b, c, d] = image.$getTransform()
    expect([a, d].every(value => value! > 0)).toBe(true)
    expect(Math.abs(b!) + Math.abs(c!)).toBeLessThan(1e-9)
  })

  it('keeps the user\'s rotation when the same image loads again', async () => {
    const props = reactive({ src: '/a.jpg', crossorigin: 'anonymous' })
    const { cropper } = mount(props)
    await settle()
    await load(cropper)
    cropper.value!.image!.$rotate('90deg')
    const before = cropper.value!.image!.$getTransform()
    props.crossorigin = 'use-credentials'
    await settle()
    await load(cropper)
    const after = cropper.value!.image!.$getTransform()
    expect(Math.sign(after[1])).toBe(Math.sign(before[1]))
    expect(after[1]).not.toBe(0)
  })
})

describe('ready and error', () => {
  const mountWithEvents = async (src: string) => {
    const events: string[] = []
    const props = reactive({
      src,
      onReady: ({ selection }: any) => events.push(`ready ${props.src} ${selection.tagName}`),
      onError: (error: Error) => events.push(`error ${props.src} ${error.message}`),
    })
    const { app, cropper } = mount(props)
    await nextTick()
    const fire = (type: string) => cropper.value!.image!.$image.dispatchEvent(new Event(type))
    return { app, props, events, fire }
  }

  it('reports a failed image, then a good one', async () => {
    const { props, events, fire } = await mountWithEvents('/broken.jpg')
    fire('error')
    await settle()
    props.src = '/a.jpg'
    await nextTick()
    fire('load')
    await settle()
    expect(events).toEqual(['error /broken.jpg Failed to load the image source', 'ready /a.jpg CROPPER-SELECTION'])
  })

  it('leaves no unhandled rejection when the image fails', async () => {
    const rejections: unknown[] = []
    const onRejection = (reason: unknown) => rejections.push(reason)
    process.on('unhandledRejection', onRejection)
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false)
    const { fire } = await mountWithEvents('/broken.jpg')
    fire('error')
    await settle()
    process.off('unhandledRejection', onRejection)
    expect(rejections).toEqual([])
  })

  it('is ready once, for the last of several images', async () => {
    const { props, events, fire } = await mountWithEvents('/a.jpg')
    fire('load')
    props.src = '/b.jpg'
    await nextTick()
    fire('load')
    await settle()
    fire('load')
    await settle()
    expect(events).toEqual(['ready /b.jpg CROPPER-SELECTION'])
  })

  it('stays silent for an empty src and after unmount', async () => {
    const { app, props, events, fire } = await mountWithEvents('')
    fire('load')
    await settle()
    props.src = '/a.jpg'
    await nextTick()
    fire('load')
    app.unmount()
    apps = []
    await settle()
    expect(events).toEqual([])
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

describe('removing a passThrough option', () => {
  const mountSelection = async (attributes: Record<string, any>) => {
    const props = reactive<Record<string, any>>({ src: '/a.jpg', passThrough: { selection: { attributes } } })
    const { cropper } = mount(props)
    await settle()
    const selection = cropper.value!.selection!
    const pass = async (passThrough?: Record<string, any>) => {
      props.passThrough = passThrough
      await settle()
    }
    return { selection, pass }
  }

  it.each([
    ['omitted', { selection: { attributes: {} } }],
    ['undefined', { selection: { attributes: { aspectRatio: undefined } } }],
    ['gone with passThrough', undefined],
  ])('restores the defaults of cropperjs and keeps the crop (%s)', async (_name, passThrough) => {
    const { selection, pass } = await mountSelection({ aspectRatio: 1, movable: false, borderRadius: '50%', class: 'mine' })
    selection.$change(10, 20, 60, 60)
    await pass(passThrough)
    // Either NaN or 0 means a free ratio
    expect(selection.aspectRatio || 0).toBe(0)
    expect(selection.movable).toBe(true)
    expect(selection.borderRadius).toBe('')
    expect(selection.hasAttribute('class')).toBe(false)
    expect([selection.x, selection.y, selection.width, selection.height]).toEqual([10, 20, 60, 60])

    selection.$change(10, 20, 100, 50)
    expect([selection.width, selection.height]).toEqual([100, 50])
  })

  it.each([1, 2])('falls back to the value `selection` still has when `selections` with %d is removed', async (shared) => {
    const own = { selection: { attributes: { aspectRatio: 1 } } }
    const { selection, pass } = await mountSelection({})
    await pass({ ...own, selections: { attributes: { aspectRatio: shared } } })
    expect(selection.aspectRatio).toBe(shared)
    await pass(own)
    expect(selection.aspectRatio).toBe(1)
    await pass({})
    expect(selection.aspectRatio || 0).toBe(0)
  })

  it('restores the default when `selection` and `selections` are removed together', async () => {
    const both = { attributes: { aspectRatio: 1 } }
    const { selection, pass } = await mountSelection({})
    await pass({ selection: both, selections: both })
    await pass(undefined)
    expect(selection.aspectRatio || 0).toBe(0)
  })

  it('keeps the rotation of the image when a limit is lifted', async () => {
    const props = reactive<Record<string, any>>({ src: '/a.jpg', passThrough: { image: { attributes: { maxInset: '100%' } } } })
    const { cropper } = mount(props)
    await settle()
    const image = cropper.value!.image!
    image.$image.dispatchEvent(new Event('load'))
    await settle()
    image.$rotate('30deg')
    const transform = image.$getTransform()
    props.passThrough = {}
    await settle()
    expect(image.maxInset).toBe('auto')
    expect(image.$getTransform()).toEqual(transform)
  })

  it('leaves positions, initial values and values changed since alone', async () => {
    const { selection, pass } = await mountSelection({ width: 70, initialCoverage: 0.8, aspectRatio: 1 })
    const reset = vi.spyOn(selection, '$reset')
    selection.aspectRatio = 2
    await settle()
    const { width } = selection
    await pass({})
    expect([selection.width, selection.initialCoverage, selection.aspectRatio]).toEqual([width, 0.8, 2])
    expect(reset).not.toHaveBeenCalled()
  })
})

it('calls handlers of cropperjs events that have no DOM property, once per event', async () => {
  const calls: string[] = []
  const passThrough = (name: string) => ({ canvas: { attributes: { onaction: () => calls.push(name) } } })
  const props = reactive<Record<string, any>>({ src: '/a.jpg', passThrough: passThrough('first') })
  const { cropper } = mount(props)
  await settle()
  const act = () => cropper.value!.canvas!.dispatchEvent(new Event('action'))
  act()
  props.passThrough = passThrough('second')
  await nextTick()
  act()
  props.passThrough = undefined
  await nextTick()
  act()
  expect(calls).toEqual(['first', 'second'])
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
