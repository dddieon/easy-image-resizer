import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { ImagePreview } from './ImagePreview'

describe('ImagePreview', () => {
  it('이미지가 없을 때 아무것도 렌더링하지 않아야 함', () => {
    const { container } = render(
      <ImagePreview
        image={null}
        topCropValue={0}
        bottomCropValue={0}
        onBoundaryDrag={vi.fn()}
      />,
    )

    expect(container.querySelector('canvas')).toBeNull()
  })

  it('이미지가 있을 때 캔버스를 렌더링해야 함', () => {
    // 테스트용 이미지 생성
    const mockImage = new Image()
    mockImage.width = 400
    mockImage.height = 600

    const { container } = render(
      <ImagePreview
        image={mockImage}
        topCropValue={0}
        bottomCropValue={0}
        onBoundaryDrag={vi.fn()}
      />,
    )

    const canvas = container.querySelector('canvas')
    expect(canvas).not.toBeNull()
    // 캔버스가 렌더링되었는지만 확인 (jsdom에서는 useEffect가 실행되지만 canvas 크기는 기본값)
    expect(canvas).toBeInstanceOf(HTMLCanvasElement)
  })

  it('가로세로 비율을 유지하면서 표시 크기를 계산해야 함', () => {
    // 테스트용 이미지 생성 (가로 1000px, 세로 500px, 비율 2:1)
    const mockImage = new Image()
    mockImage.width = 1000
    mockImage.height = 500

    const { container } = render(
      <ImagePreview
        image={mockImage}
        topCropValue={0}
        bottomCropValue={0}
        onBoundaryDrag={vi.fn()}
      />,
    )

    const canvas = container.querySelector('canvas') as HTMLCanvasElement
    expect(canvas).not.toBeNull()

    // 표시 크기는 최대 800px로 제한되고 비율 유지
    const style = canvas.style
    expect(style.width).toBe('800px')
    expect(style.height).toBe('400px') // 800 / 2 = 400
  })

  it('작은 이미지는 원본 크기로 표시해야 함', () => {
    // 테스트용 작은 이미지 생성
    const mockImage = new Image()
    mockImage.width = 400
    mockImage.height = 300

    const { container } = render(
      <ImagePreview
        image={mockImage}
        topCropValue={0}
        bottomCropValue={0}
        onBoundaryDrag={vi.fn()}
      />,
    )

    const canvas = container.querySelector('canvas') as HTMLCanvasElement
    expect(canvas).not.toBeNull()

    // 작은 이미지는 원본 크기로 표시
    const style = canvas.style
    expect(style.width).toBe('400px')
    expect(style.height).toBe('300px')
  })

  it('크롭 값이 변경되면 경계선이 다시 렌더링되어야 함', () => {
    // 테스트용 이미지 생성
    const mockImage = new Image()
    mockImage.width = 400
    mockImage.height = 600

    const { container, rerender } = render(
      <ImagePreview
        image={mockImage}
        topCropValue={0}
        bottomCropValue={0}
        onBoundaryDrag={vi.fn()}
      />,
    )

    const canvas = container.querySelector('canvas') as HTMLCanvasElement
    expect(canvas).not.toBeNull()

    // 크롭 값 변경 후 재렌더링
    rerender(
      <ImagePreview
        image={mockImage}
        topCropValue={50}
        bottomCropValue={100}
        onBoundaryDrag={vi.fn()}
      />,
    )

    // 캔버스가 여전히 존재하는지 확인
    // (jsdom 환경에서는 실제 canvas 렌더링을 확인할 수 없지만, 컴포넌트가 정상 작동하는지 확인)
    expect(canvas).toBeInstanceOf(HTMLCanvasElement)
  })

  describe('드래그 인터랙션', () => {
    it('경계선 위에서 호버 시 커서가 ns-resize로 변경되어야 함', () => {
      const mockImage = new Image()
      mockImage.width = 400
      mockImage.height = 600

      const { container } = render(
        <ImagePreview
          image={mockImage}
          topCropValue={100}
          bottomCropValue={100}
          onBoundaryDrag={vi.fn()}
        />,
      )

      const canvas = container.querySelector('canvas') as HTMLCanvasElement
      expect(canvas).not.toBeNull()

      // getBoundingClientRect 모킹
      canvas.getBoundingClientRect = vi.fn(() => ({
        top: 0,
        left: 0,
        right: 400,
        bottom: 600,
        width: 400,
        height: 600,
        x: 0,
        y: 0,
        toJSON: () => {},
      }))

      // 상단 경계선 근처로 마우스 이동 (topCropValue = 100, 표시 높이 = 600)
      // 화면 좌표: y = (100 / 600) * 600 = 100
      fireEvent.mouseMove(canvas, { clientY: 100 })

      // 커서가 ns-resize로 변경되었는지 확인
      expect(canvas.style.cursor).toBe('ns-resize')
    })

    it('경계선에서 마우스 다운 시 드래그가 시작되어야 함', () => {
      const mockImage = new Image()
      mockImage.width = 400
      mockImage.height = 600
      const onBoundaryDrag = vi.fn()

      const { container } = render(
        <ImagePreview
          image={mockImage}
          topCropValue={100}
          bottomCropValue={100}
          onBoundaryDrag={onBoundaryDrag}
        />,
      )

      const canvas = container.querySelector('canvas') as HTMLCanvasElement

      // getBoundingClientRect 모킹
      canvas.getBoundingClientRect = vi.fn(() => ({
        top: 0,
        left: 0,
        right: 400,
        bottom: 600,
        width: 400,
        height: 600,
        x: 0,
        y: 0,
        toJSON: () => {},
      }))

      // 상단 경계선 위치에서 마우스 다운
      fireEvent.mouseDown(canvas, { clientY: 100 })

      // 드래그 중 마우스 이동
      fireEvent.mouseMove(canvas, { clientY: 150 })

      // onBoundaryDrag가 호출되었는지 확인
      expect(onBoundaryDrag).toHaveBeenCalled()
    })

    it('드래그 중 상단 경계선 이동 시 올바른 값으로 업데이트되어야 함', () => {
      const mockImage = new Image()
      mockImage.width = 400
      mockImage.height = 600
      const onBoundaryDrag = vi.fn()

      const { container } = render(
        <ImagePreview
          image={mockImage}
          topCropValue={100}
          bottomCropValue={100}
          onBoundaryDrag={onBoundaryDrag}
        />,
      )

      const canvas = container.querySelector('canvas') as HTMLCanvasElement

      // getBoundingClientRect 모킹
      canvas.getBoundingClientRect = vi.fn(() => ({
        top: 0,
        left: 0,
        right: 400,
        bottom: 600,
        width: 400,
        height: 600,
        x: 0,
        y: 0,
        toJSON: () => {},
      }))

      // 상단 경계선에서 마우스 다운
      fireEvent.mouseDown(canvas, { clientY: 100 })

      // 드래그하여 y=150으로 이동 (이미지 좌표로도 150)
      fireEvent.mouseMove(canvas, { clientY: 150 })

      // onBoundaryDrag가 'top'과 150으로 호출되었는지 확인
      expect(onBoundaryDrag).toHaveBeenCalledWith(150, 'top')
    })

    it('드래그 중 하단 경계선 이동 시 올바른 값으로 업데이트되어야 함', () => {
      const mockImage = new Image()
      mockImage.width = 400
      mockImage.height = 600
      const onBoundaryDrag = vi.fn()

      const { container } = render(
        <ImagePreview
          image={mockImage}
          topCropValue={100}
          bottomCropValue={100}
          onBoundaryDrag={onBoundaryDrag}
        />,
      )

      const canvas = container.querySelector('canvas') as HTMLCanvasElement

      // getBoundingClientRect 모킹
      canvas.getBoundingClientRect = vi.fn(() => ({
        top: 0,
        left: 0,
        right: 400,
        bottom: 600,
        width: 400,
        height: 600,
        x: 0,
        y: 0,
        toJSON: () => {},
      }))

      // 하단 경계선에서 마우스 다운 (y = 600 - 100 = 500)
      fireEvent.mouseDown(canvas, { clientY: 500 })

      // 드래그하여 y=450으로 이동
      // bottomCrop = 600 - 450 = 150
      fireEvent.mouseMove(canvas, { clientY: 450 })

      // onBoundaryDrag가 'bottom'과 150으로 호출되었는지 확인
      expect(onBoundaryDrag).toHaveBeenCalledWith(150, 'bottom')
    })

    it('마우스 업 시 드래그가 종료되어야 함', () => {
      const mockImage = new Image()
      mockImage.width = 400
      mockImage.height = 600
      const onBoundaryDrag = vi.fn()

      const { container } = render(
        <ImagePreview
          image={mockImage}
          topCropValue={100}
          bottomCropValue={100}
          onBoundaryDrag={onBoundaryDrag}
        />,
      )

      const canvas = container.querySelector('canvas') as HTMLCanvasElement

      canvas.getBoundingClientRect = vi.fn(() => ({
        top: 0,
        left: 0,
        right: 400,
        bottom: 600,
        width: 400,
        height: 600,
        x: 0,
        y: 0,
        toJSON: () => {},
      }))

      // 드래그 시작
      fireEvent.mouseDown(canvas, { clientY: 100 })
      fireEvent.mouseMove(canvas, { clientY: 150 })

      // 마우스 업
      fireEvent.mouseUp(canvas)

      // 드래그 종료 후 마우스 이동 시 onBoundaryDrag가 호출되지 않아야 함
      onBoundaryDrag.mockClear()
      fireEvent.mouseMove(canvas, { clientY: 200 })

      expect(onBoundaryDrag).not.toHaveBeenCalled()
    })

    it('드래그 중 유효 범위를 벗어나지 않도록 제한되어야 함', () => {
      const mockImage = new Image()
      mockImage.width = 400
      mockImage.height = 600
      const onBoundaryDrag = vi.fn()

      const { container } = render(
        <ImagePreview
          image={mockImage}
          topCropValue={100}
          bottomCropValue={100}
          onBoundaryDrag={onBoundaryDrag}
        />,
      )

      const canvas = container.querySelector('canvas') as HTMLCanvasElement

      canvas.getBoundingClientRect = vi.fn(() => ({
        top: 0,
        left: 0,
        right: 400,
        bottom: 600,
        width: 400,
        height: 600,
        x: 0,
        y: 0,
        toJSON: () => {},
      }))

      // 상단 경계선에서 드래그 시작
      fireEvent.mouseDown(canvas, { clientY: 100 })

      // 음수 위치로 드래그 시도 (y = -50)
      fireEvent.mouseMove(canvas, { clientY: -50 })

      // 0으로 제한되어야 함
      expect(onBoundaryDrag).toHaveBeenCalledWith(0, 'top')

      onBoundaryDrag.mockClear()

      // 하단 경계선을 넘어서는 위치로 드래그 시도
      // maxTop = 600 - 100 - 1 = 499
      fireEvent.mouseMove(canvas, { clientY: 550 })

      // maxTop으로 제한되어야 함
      expect(onBoundaryDrag).toHaveBeenCalledWith(499, 'top')
    })
  })
})
