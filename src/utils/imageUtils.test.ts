/**
 * imageUtils 유틸리티 함수 테스트
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { loadImage, cropImage } from './imageUtils'

// jsdom 환경에서 global 타입 선언
declare const global: typeof globalThis

describe('loadImage', () => {
  let originalImage: typeof Image
  let originalFileReader: typeof FileReader

  beforeEach(() => {
    // 원본 저장
    originalImage = global.Image
    originalFileReader = global.FileReader
  })

  afterEach(() => {
    // 원본 복원
    global.Image = originalImage
    global.FileReader = originalFileReader
  })

  it('유효한 이미지 파일을 HTMLImageElement로 로드해야 함', async () => {
    const mockImageData = 'data:image/png;base64,mockdata'

    // FileReader 모킹

    global.FileReader = class MockFileReader {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onload: ((e: any) => void) | null = null
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onerror: ((e: any) => void) | null = null

      readAsDataURL() {
        // 비동기로 onload 호출
        Promise.resolve().then(() => {
          if (this.onload) {
            this.onload({ target: { result: mockImageData } })
          }
        })
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any

    // Image 모킹

    global.Image = class MockImage {
      onload: (() => void) | null = null
      onerror: ((e: Event) => void) | null = null
      _src: string = ''
      width: number = 100
      height: number = 200

      set src(value: string) {
        this._src = value
        // src가 설정되면 비동기로 onload 호출
        Promise.resolve().then(() => {
          if (this.onload) {
            this.onload()
          }
        })
      }

      get src() {
        return this._src
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any

    const file = new File(['test'], 'test.png', { type: 'image/png' })
    const image = await loadImage(file)

    expect(image).toBeDefined()
    expect(image.width).toBe(100)
    expect(image.height).toBe(200)
  })

  it('FileReader 에러 발생 시 reject해야 함', async () => {
    // FileReader 모킹 - 에러 발생

    global.FileReader = class MockFileReader {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onload: ((e: any) => void) | null = null
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onerror: ((e: any) => void) | null = null

      readAsDataURL() {
        Promise.resolve().then(() => {
          if (this.onerror) {
            this.onerror(new ProgressEvent('error'))
          }
        })
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any

    const file = new File(['test'], 'test.png', { type: 'image/png' })

    await expect(loadImage(file)).rejects.toBeDefined()
  })

  it('Image 로딩 에러 발생 시 reject해야 함', async () => {
    const mockImageData = 'data:image/png;base64,invalid'

    // FileReader 모킹 - 성공

    global.FileReader = class MockFileReader {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onload: ((e: any) => void) | null = null
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onerror: ((e: any) => void) | null = null

      readAsDataURL() {
        Promise.resolve().then(() => {
          if (this.onload) {
            this.onload({ target: { result: mockImageData } })
          }
        })
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any

    // Image 모킹 - 에러 발생

    global.Image = class MockImage {
      onload: (() => void) | null = null
      onerror: ((e: Event) => void) | null = null
      _src: string = ''

      set src(value: string) {
        this._src = value
        Promise.resolve().then(() => {
          if (this.onerror) {
            this.onerror(new Event('error'))
          }
        })
      }

      get src() {
        return this._src
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any

    const file = new File(['test'], 'test.png', { type: 'image/png' })

    await expect(loadImage(file)).rejects.toBeDefined()
  })

  it('Promise를 반환해야 함', () => {
    const file = new File(['test'], 'test.png', { type: 'image/png' })
    const result = loadImage(file)

    expect(result).toBeInstanceOf(Promise)
  })
})

describe('cropImage', () => {
  let mockCanvas: HTMLCanvasElement
  let mockContext: CanvasRenderingContext2D
  let mockImage: HTMLImageElement

  beforeEach(() => {
    // Canvas와 Context 모킹
    mockContext = {
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D

    mockCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => mockContext),
      toDataURL: vi.fn(() => 'data:image/png;base64,mockdata'),
    } as unknown as HTMLCanvasElement

    // document.createElement 모킹
    vi.spyOn(document, 'createElement').mockReturnValue(mockCanvas)

    // 테스트용 이미지 생성
    mockImage = {
      width: 800,
      height: 1000,
    } as HTMLImageElement
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('올바른 크기의 캔버스를 생성해야 함', () => {
    cropImage(mockImage, 100, 50)

    expect(mockCanvas.width).toBe(800) // 원본 너비 유지
    expect(mockCanvas.height).toBe(850) // 1000 - 100 - 50
  })

  it('올바른 소스 및 대상 파라미터로 drawImage를 호출해야 함', () => {
    cropImage(mockImage, 100, 50)

    expect(mockContext.drawImage).toHaveBeenCalledWith(
      mockImage,
      0, // 소스 x
      100, // 소스 y (topCrop)
      800, // 소스 width
      850, // 소스 height (newHeight)
      0, // 대상 x
      0, // 대상 y
      800, // 대상 width
      850, // 대상 height (newHeight)
    )
  })

  it('PNG 형식의 data URL을 반환해야 함', () => {
    const result = cropImage(mockImage, 100, 50)

    expect(mockCanvas.toDataURL).toHaveBeenCalledWith('image/png')
    expect(result).toBe('data:image/png;base64,mockdata')
  })

  it('상단과 하단 크롭 값이 0일 때 원본 크기를 유지해야 함', () => {
    cropImage(mockImage, 0, 0)

    expect(mockCanvas.width).toBe(800)
    expect(mockCanvas.height).toBe(1000)
  })

  it('newHeight를 originalHeight - topCrop - bottomCrop로 계산해야 함', () => {
    // 테스트 케이스 1: 상단 200px, 하단 300px 제거
    cropImage(mockImage, 200, 300)
    expect(mockCanvas.height).toBe(500) // 1000 - 200 - 300

    // 테스트 케이스 2: 상단 100px, 하단 100px 제거
    cropImage(mockImage, 100, 100)
    expect(mockCanvas.height).toBe(800) // 1000 - 100 - 100
  })

  it('원본 이미지의 너비를 유지해야 함', () => {
    cropImage(mockImage, 100, 50)
    expect(mockCanvas.width).toBe(800)

    cropImage(mockImage, 500, 400)
    expect(mockCanvas.width).toBe(800)
  })
})

describe('validateCropValues', () => {
  // validateCropValues를 동적으로 import
  const getValidateCropValues = async () => {
    const module = await import('./imageUtils')
    return module.validateCropValues
  }

  it('유효한 크롭 값에 대해 isValid: true를 반환해야 함', async () => {
    const validateCropValues = await getValidateCropValues()
    const result = validateCropValues(100, 50, 1000)

    expect(result.isValid).toBe(true)
    expect(result.error).toBeNull()
  })

  it('음수 상단 크롭 값에 대해 에러를 반환해야 함', async () => {
    const validateCropValues = await getValidateCropValues()
    const result = validateCropValues(-10, 50, 1000)

    expect(result.isValid).toBe(false)
    expect(result.error).toBe('상단 크롭 값은 0 이상이어야 합니다')
  })

  it('음수 하단 크롭 값에 대해 에러를 반환해야 함', async () => {
    const validateCropValues = await getValidateCropValues()
    const result = validateCropValues(100, -50, 1000)

    expect(result.isValid).toBe(false)
    expect(result.error).toBe('하단 크롭 값은 0 이상이어야 합니다')
  })

  it('전체 크롭 값이 이미지 높이를 초과하면 에러를 반환해야 함', async () => {
    const validateCropValues = await getValidateCropValues()
    const result = validateCropValues(600, 500, 1000)

    expect(result.isValid).toBe(false)
    expect(result.error).toContain('전체 크롭 값이 이미지 높이를 초과합니다')
  })

  it('전체 크롭 값이 이미지 높이와 같으면 에러를 반환해야 함', async () => {
    const validateCropValues = await getValidateCropValues()
    const result = validateCropValues(500, 500, 1000)

    expect(result.isValid).toBe(false)
    expect(result.error).toContain('전체 크롭 값이 이미지 높이를 초과합니다')
  })

  it('경계값: 크롭 영역이 1픽셀일 때 유효해야 함', async () => {
    const validateCropValues = await getValidateCropValues()
    const result = validateCropValues(500, 499, 1000)

    expect(result.isValid).toBe(true)
    expect(result.error).toBeNull()
  })

  it('경계값: 크롭 값이 0일 때 유효해야 함', async () => {
    const validateCropValues = await getValidateCropValues()
    const result = validateCropValues(0, 0, 1000)

    expect(result.isValid).toBe(true)
    expect(result.error).toBeNull()
  })

  it('Requirements 5.1: 상단 크롭 값이 0보다 작으면 거부해야 함', async () => {
    const validateCropValues = await getValidateCropValues()
    const result = validateCropValues(-1, 0, 1000)

    expect(result.isValid).toBe(false)
    expect(result.error).not.toBeNull()
  })

  it('Requirements 5.2: 하단 크롭 값이 0보다 작으면 거부해야 함', async () => {
    const validateCropValues = await getValidateCropValues()
    const result = validateCropValues(0, -1, 1000)

    expect(result.isValid).toBe(false)
    expect(result.error).not.toBeNull()
  })

  it('Requirements 5.3: 상단 + 하단 크롭 값이 이미지 높이 이상이면 거부해야 함', async () => {
    const validateCropValues = await getValidateCropValues()
    const result = validateCropValues(500, 500, 1000)

    expect(result.isValid).toBe(false)
    expect(result.error).not.toBeNull()
  })
})
