import { useState } from 'react'
import './App.css'
import { validateCropValues, cropImage } from './utils/imageUtils'
import { downloadAsZip } from './utils/zipUtils'
import {
  ImageUpload,
  CropControls,
  ImagePreview,
  ActionButtons,
  PresetManager,
} from './components'

/**
 * Image Resizer
 *
 * 사용자가 여러 이미지를 업로드하고 상단과 하단에서 픽셀 단위로 크롭할 수 있는
 * 단일 페이지 애플리케이션입니다.
 */
function App() {
  // 원본 이미지들 상태 (업로드된 이미지들)
  const [originalImages, setOriginalImages] = useState<HTMLImageElement[]>([])
  const [imageFilenames, setImageFilenames] = useState<string[]>([])

  // 현재 보고 있는 이미지 인덱스
  const [currentImageIndex, setCurrentImageIndex] = useState<number>(0)

  // 크롭된 이미지들 Data URL (PNG 형식)
  const [croppedImages, setCroppedImages] = useState<string[]>([])

  // 상단에서 제거할 픽셀 수 (초기값: 0)
  const [topCropValue, setTopCropValue] = useState<number>(0)

  // 하단에서 제거할 픽셀 수 (초기값: 0)
  const [bottomCropValue, setBottomCropValue] = useState<number>(0)

  // 유효성 검사 오류 메시지
  const [validationError, setValidationError] = useState<string | null>(null)

  // 현재 이미지
  const currentImage = originalImages[currentImageIndex] || null

  /**
   * 이미지 업로드 핸들러
   *
   * 사용자가 이미지 파일들을 선택하면 호출됩니다.
   * 이미지들을 로드하고 애플리케이션 상태를 초기화합니다.
   *
   * @param images - 로드된 HTMLImageElement 배열
   * @param filenames - 파일명 배열
   *
   * Requirements: 1.2, 1.3, 1.4, 1.5
   */
  const handleImagesUpload = (
    images: HTMLImageElement[],
    filenames: string[],
  ): void => {
    // 상태 초기화
    setOriginalImages(images)
    setImageFilenames(filenames)
    setCurrentImageIndex(0)
    setTopCropValue(0)
    setBottomCropValue(0)
    setCroppedImages([])
    setValidationError(null)
  }

  /**
   * 상단 크롭 값 변경 핸들러
   */
  const handleTopCropChange = (value: number): void => {
    setTopCropValue(value)

    // 이미지가 로드된 경우에만 유효성 검사 수행
    if (currentImage) {
      const validationResult = validateCropValues(
        value,
        bottomCropValue,
        currentImage.height,
      )
      setValidationError(validationResult.error)
    }
  }

  /**
   * 하단 크롭 값 변경 핸들러
   */
  const handleBottomCropChange = (value: number): void => {
    setBottomCropValue(value)

    // 이미지가 로드된 경우에만 유효성 검사 수행
    if (currentImage) {
      const validationResult = validateCropValues(
        topCropValue,
        value,
        currentImage.height,
      )
      setValidationError(validationResult.error)
    }
  }

  /**
   * 경계선 드래그 핸들러
   */
  const handleBoundaryDrag = (y: number, target: 'top' | 'bottom'): void => {
    if (target === 'top') {
      handleTopCropChange(y)
    } else {
      handleBottomCropChange(y)
    }
  }

  /**
   * 크롭 실행 핸들러 - 모든 이미지를 크롭합니다
   */
  const executeCrop = (): void => {
    if (originalImages.length === 0) {
      return
    }

    // 모든 이미지를 크롭
    const cropped = originalImages.map((image) =>
      cropImage(image, topCropValue, bottomCropValue),
    )

    setCroppedImages(cropped)
  }

  /**
   * 이미지 다운로드 핸들러
   * 단일 이미지면 PNG로, 여러 이미지면 ZIP으로 다운로드
   */
  const downloadImage = async (): Promise<void> => {
    if (croppedImages.length === 0) {
      return
    }

    if (croppedImages.length === 1) {
      // 단일 이미지: PNG 다운로드
      const link = document.createElement('a')
      link.href = croppedImages[0]
      link.download = 'cropped-image.png'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } else {
      // 여러 이미지: ZIP 다운로드
      const zipData = croppedImages.map((dataUrl, index) => ({
        dataUrl,
        filename: `cropped-${imageFilenames[index] || `image-${index + 1}.png`}`,
      }))
      await downloadAsZip(zipData)
    }
  }

  /**
   * 프리셋 불러오기 핸들러
   */
  const handleLoadPreset = (topCrop: number, bottomCrop: number): void => {
    setTopCropValue(topCrop)
    setBottomCropValue(bottomCrop)

    // 유효성 검사
    if (currentImage) {
      const validationResult = validateCropValues(
        topCrop,
        bottomCrop,
        currentImage.height,
      )
      setValidationError(validationResult.error)
    }
  }

  /**
   * 이전 이미지로 이동
   */
  const handlePrevImage = (): void => {
    if (currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1)
    }
  }

  /**
   * 다음 이미지로 이동
   */
  const handleNextImage = (): void => {
    if (currentImageIndex < originalImages.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1)
    }
  }

  // 파생 값 계산
  const canCrop = validationError === null && originalImages.length > 0
  const canDownload = croppedImages.length > 0

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>Image Resizer</h1>
      <p>여러 이미지를 업로드하고 상단과 하단을 픽셀 단위로 크롭하세요.</p>

      {/* 이미지 업로드 컴포넌트 */}
      <ImageUpload onImagesLoad={handleImagesUpload} />

      {/* 프리셋 관리자 */}
      {originalImages.length > 0 && (
        <PresetManager
          currentTopCrop={topCropValue}
          currentBottomCrop={bottomCropValue}
          onLoadPreset={handleLoadPreset}
        />
      )}

      {/* 크롭 컨트롤 컴포넌트 */}
      {originalImages.length > 0 && (
        <CropControls
          topCropValue={topCropValue}
          bottomCropValue={bottomCropValue}
          onTopCropChange={handleTopCropChange}
          onBottomCropChange={handleBottomCropChange}
          validationError={validationError}
        />
      )}

      {/* 이미지 네비게이션 */}
      {originalImages.length > 1 && (
        <div
          style={{
            marginTop: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <button
            onClick={handlePrevImage}
            disabled={currentImageIndex === 0}
            style={{
              padding: '10px 20px',
              backgroundColor: currentImageIndex === 0 ? '#ccc' : '#2196F3',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: currentImageIndex === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            ← 이전
          </button>
          <span style={{ fontSize: '16px', fontWeight: 'bold' }}>
            {currentImageIndex + 1} / {originalImages.length}
          </span>
          <button
            onClick={handleNextImage}
            disabled={currentImageIndex === originalImages.length - 1}
            style={{
              padding: '10px 20px',
              backgroundColor:
                currentImageIndex === originalImages.length - 1
                  ? '#ccc'
                  : '#2196F3',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor:
                currentImageIndex === originalImages.length - 1
                  ? 'not-allowed'
                  : 'pointer',
            }}
          >
            다음 →
          </button>
        </div>
      )}

      {/* 이미지 미리보기 컴포넌트 */}
      <div style={{ marginTop: '20px' }}>
        <h3>미리보기: {imageFilenames[currentImageIndex] || '이미지'}</h3>
        <ImagePreview
          image={currentImage}
          topCropValue={topCropValue}
          bottomCropValue={bottomCropValue}
          onBoundaryDrag={handleBoundaryDrag}
        />
      </div>

      {/* 액션 버튼 컴포넌트 */}
      {originalImages.length > 0 && (
        <ActionButtons
          canCrop={canCrop}
          canDownload={canDownload}
          onCrop={executeCrop}
          onDownload={downloadImage}
        />
      )}

      {/* 크롭 결과 정보 */}
      {croppedImages.length > 0 && (
        <div
          style={{
            marginTop: '30px',
            padding: '15px',
            backgroundColor: '#e8f5e9',
            borderRadius: '4px',
          }}
        >
          <h3 style={{ marginTop: 0 }}>✓ 크롭 완료</h3>
          <p>
            {croppedImages.length}개의 이미지가 크롭되었습니다.
            {croppedImages.length > 1
              ? ' ZIP 파일로 다운로드됩니다.'
              : ' PNG 파일로 다운로드됩니다.'}
          </p>
        </div>
      )}
    </div>
  )
}

export default App
