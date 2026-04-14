import { useEffect, useRef, useState } from 'react'

/**
 * ImagePreview 컴포넌트의 Props 인터페이스
 */
export interface ImagePreviewProps {
  /** 미리보기할 이미지 (null이면 아무것도 렌더링하지 않음) */
  image: HTMLImageElement | null
  /** 상단에서 제거할 픽셀 수 */
  topCropValue: number
  /** 하단에서 제거할 픽셀 수 */
  bottomCropValue: number
  /** 경계선 드래그 핸들러 */
  onBoundaryDrag: (y: number, target: 'top' | 'bottom') => void
}

/**
 * 이미지 미리보기 컴포넌트
 *
 * Canvas API를 사용하여 원본 이미지를 렌더링하고,
 * 크롭 영역을 시각적으로 표시합니다.
 * 가로세로 비율을 유지하면서 캔버스 크기를 조정합니다.
 */
export function ImagePreview({
  image,
  topCropValue,
  bottomCropValue,
  onBoundaryDrag,
}: ImagePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [dragTarget, setDragTarget] = useState<'top' | 'bottom' | null>(null)
  const [hoveredLine, setHoveredLine] = useState<'top' | 'bottom' | null>(null)

  // 이미지 또는 크롭 값이 변경될 때마다 캔버스에 렌더링
  useEffect(() => {
    if (!image || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // 캔버스의 실제 픽셀 크기를 원본 이미지 크기로 설정
    canvas.width = image.width
    canvas.height = image.height

    // 원본 이미지를 캔버스에 그리기
    ctx.drawImage(image, 0, 0)

    // 제거될 영역에 반투명 오버레이 그리기
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'

    // 상단 제거 영역 (0부터 topCropValue까지)
    if (topCropValue > 0) {
      ctx.fillRect(0, 0, image.width, topCropValue)
    }

    // 하단 제거 영역 (imageHeight - bottomCropValue부터 끝까지)
    if (bottomCropValue > 0) {
      ctx.fillRect(
        0,
        image.height - bottomCropValue,
        image.width,
        bottomCropValue,
      )
    }

    // 경계선 그리기
    ctx.strokeStyle = '#ff0000' // 빨간색 경계선
    ctx.lineWidth = 2

    // 상단 경계선 (y = topCropValue)
    if (topCropValue > 0) {
      ctx.beginPath()
      ctx.moveTo(0, topCropValue)
      ctx.lineTo(image.width, topCropValue)
      ctx.stroke()
    }

    // 하단 경계선 (y = imageHeight - bottomCropValue)
    if (bottomCropValue > 0) {
      ctx.beginPath()
      ctx.moveTo(0, image.height - bottomCropValue)
      ctx.lineTo(image.width, image.height - bottomCropValue)
      ctx.stroke()
    }
  }, [image, topCropValue, bottomCropValue])

  /**
   * 마우스 다운 핸들러 - 드래그 시작
   * 경계선 위에서 마우스를 누르면 드래그 모드를 활성화합니다.
   */
  const handleMouseDown = (
    e: React.MouseEvent<HTMLCanvasElement>,
    target: 'top' | 'bottom',
  ) => {
    e.preventDefault()
    setIsDragging(true)
    setDragTarget(target)
  }

  /**
   * 마우스 무브 핸들러 - 드래그 중 크롭 값 업데이트
   * 화면 좌표를 이미지 좌표로 변환하고 유효한 범위로 제한합니다.
   */
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!image || !canvasRef.current) return

    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const y = e.clientY - rect.top

    // 화면 좌표를 이미지 좌표로 변환
    const scaleY = image.height / rect.height
    const imageY = y * scaleY

    // 호버 상태 업데이트 (드래그 중이 아닐 때만)
    if (!isDragging) {
      const topLineY = (topCropValue / image.height) * rect.height
      const bottomLineY =
        ((image.height - bottomCropValue) / image.height) * rect.height
      const threshold = 5 // 5px 범위 내에서 호버 감지

      if (Math.abs(y - topLineY) < threshold) {
        setHoveredLine('top')
      } else if (Math.abs(y - bottomLineY) < threshold) {
        setHoveredLine('bottom')
      } else {
        setHoveredLine(null)
      }
      return
    }

    // 드래그 중일 때만 크롭 값 업데이트
    if (!dragTarget) return

    if (dragTarget === 'top') {
      // 상단 경계선 드래그: 0부터 (imageHeight - bottomCropValue - 1)까지 제한
      const maxTop = image.height - bottomCropValue - 1
      const newTopCrop = Math.max(0, Math.min(imageY, maxTop))
      onBoundaryDrag(Math.round(newTopCrop), 'top')
    } else {
      // 하단 경계선 드래그: 0부터 (imageHeight - topCropValue - 1)까지 제한
      const maxBottom = image.height - topCropValue - 1
      const newBottomCrop = image.height - imageY
      onBoundaryDrag(
        Math.max(0, Math.min(Math.round(newBottomCrop), maxBottom)),
        'bottom',
      )
    }
  }

  /**
   * 마우스 업 핸들러 - 드래그 종료
   */
  const handleMouseUp = () => {
    setIsDragging(false)
    setDragTarget(null)
  }

  /**
   * 마우스 리브 핸들러 - 캔버스를 벗어날 때 호버 상태 초기화
   */
  const handleMouseLeave = () => {
    setHoveredLine(null)
    // 드래그 중에 캔버스를 벗어나면 드래그 종료
    if (isDragging) {
      setIsDragging(false)
      setDragTarget(null)
    }
  }

  /**
   * 경계선 위에서 마우스 다운 이벤트를 감지하기 위한 핸들러
   */
  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!image || !canvasRef.current) return

    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const y = e.clientY - rect.top

    // 경계선 근처인지 확인 (5px 범위)
    const topLineY = (topCropValue / image.height) * rect.height
    const bottomLineY =
      ((image.height - bottomCropValue) / image.height) * rect.height
    const threshold = 5

    if (Math.abs(y - topLineY) < threshold) {
      handleMouseDown(e, 'top')
    } else if (Math.abs(y - bottomLineY) < threshold) {
      handleMouseDown(e, 'bottom')
    }
  }

  // 전역 마우스 업 이벤트 리스너 추가 (드래그 중 캔버스 밖에서 마우스를 놓을 때 처리)
  useEffect(() => {
    if (isDragging) {
      const handleGlobalMouseUp = () => {
        setIsDragging(false)
        setDragTarget(null)
      }
      window.addEventListener('mouseup', handleGlobalMouseUp)
      return () => window.removeEventListener('mouseup', handleGlobalMouseUp)
    }
  }, [isDragging])

  // 이미지가 없으면 아무것도 렌더링하지 않음
  if (!image) {
    return null
  }

  // 캔버스 표시 크기 계산 (가로세로 비율 유지)
  // 최대 너비를 800px로 제한
  const maxDisplayWidth = 800
  const aspectRatio = image.width / image.height
  const displayWidth = Math.min(maxDisplayWidth, image.width)
  const displayHeight = displayWidth / aspectRatio

  // 커서 스타일 결정
  let cursor = 'default'
  if (isDragging) {
    cursor = 'ns-resize' // 드래그 중에는 상하 리사이즈 커서
  } else if (hoveredLine) {
    cursor = 'ns-resize' // 경계선 위에 호버 시 상하 리사이즈 커서
  }

  return (
    <div style={{ maxWidth: '100%', overflow: 'auto' }}>
      <canvas
        ref={canvasRef}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        style={{
          width: `${displayWidth}px`,
          height: `${displayHeight}px`,
          border: '1px solid #ccc',
          display: 'block',
          cursor,
        }}
      />
    </div>
  )
}
