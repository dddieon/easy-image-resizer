/**
 * 이미지 로딩 유틸리티 함수
 *
 * 이 파일은 Canvas API를 사용한 이미지 처리를 위한 유틸리티 함수들을 제공합니다.
 */

/**
 * File 객체를 HTMLImageElement로 로드합니다.
 *
 * @param file - 로드할 이미지 파일
 * @returns HTMLImageElement로 resolve되는 Promise
 * @throws FileReader 또는 Image 로딩 실패 시 reject
 *
 * @example
 * ```typescript
 * const file = event.target.files[0];
 * try {
 *   const image = await loadImage(file);
 *   console.log(`이미지 크기: ${image.width}x${image.height}`);
 * } catch (error) {
 *   console.error('이미지 로딩 실패:', error);
 * }
 * ```
 */
export function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const reader = new FileReader()

    reader.onload = (e) => {
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = e.target?.result as string
    }

    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
/**
 * Canvas API를 사용하여 이미지를 크롭합니다.
 *
 * 이 함수는 원본 이미지의 상단과 하단에서 지정된 픽셀만큼 제거하고,
 * 중간 영역만 포함하는 새로운 이미지를 생성합니다.
 * 픽셀 단위의 정확한 크롭을 제공하며, 리사이징이나 압축 없이 원본 픽셀 데이터를 보존합니다.
 *
 * @param image - 크롭할 원본 HTMLImageElement
 * @param topCrop - 상단에서 제거할 픽셀 수
 * @param bottomCrop - 하단에서 제거할 픽셀 수
 * @returns PNG 형식의 data URL 문자열
 *
 * @example
 * ```typescript
 * const croppedDataUrl = cropImage(originalImage, 100, 50);
 * // 상단 100px, 하단 50px를 제거한 이미지의 data URL 반환
 * ```
 *
 * @remarks
 * - newHeight는 originalHeight - topCrop - bottomCrop로 계산됩니다
 * - 원본 이미지의 너비는 유지됩니다
 * - Canvas의 drawImage를 사용하여 픽셀 정확도를 보장합니다
 * - 결과는 PNG 형식으로 반환되어 무손실 품질을 유지합니다
 */
export function cropImage(
  image: HTMLImageElement,
  topCrop: number,
  bottomCrop: number,
): string {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!

  const originalWidth = image.width
  const originalHeight = image.height
  const newHeight = originalHeight - topCrop - bottomCrop

  canvas.width = originalWidth
  canvas.height = newHeight

  // 크롭된 부분을 그립니다
  ctx.drawImage(
    image,
    0,
    topCrop, // 소스 x, y
    originalWidth,
    newHeight, // 소스 width, height
    0,
    0, // 대상 x, y
    originalWidth,
    newHeight, // 대상 width, height
  )

  return canvas.toDataURL('image/png')
}

/**
 * 유효성 검사 결과 인터페이스
 */
export interface ValidationResult {
  isValid: boolean
  error: string | null
}

/**
 * 크롭 값의 유효성을 검사합니다.
 *
 * 이 함수는 상단 및 하단 크롭 값이 유효한지 확인합니다:
 * - topCrop과 bottomCrop은 0 이상이어야 합니다
 * - topCrop + bottomCrop은 이미지 높이보다 작아야 합니다 (최소 1픽셀의 크롭 영역 필요)
 *
 * @param topCrop - 상단에서 제거할 픽셀 수
 * @param bottomCrop - 하단에서 제거할 픽셀 수
 * @param imageHeight - 원본 이미지의 높이
 * @returns 유효성 검사 결과 (isValid와 error 메시지)
 *
 * @example
 * ```typescript
 * const result = validateCropValues(100, 50, 1000);
 * if (!result.isValid) {
 *   console.error(result.error);
 * }
 * ```
 *
 * Requirements: 5.1, 5.2, 5.3
 */
export function validateCropValues(
  topCrop: number,
  bottomCrop: number,
  imageHeight: number,
): ValidationResult {
  if (topCrop < 0) {
    return { isValid: false, error: '상단 크롭 값은 0 이상이어야 합니다' }
  }

  if (bottomCrop < 0) {
    return { isValid: false, error: '하단 크롭 값은 0 이상이어야 합니다' }
  }

  if (topCrop + bottomCrop >= imageHeight) {
    return {
      isValid: false,
      error:
        '전체 크롭 값이 이미지 높이를 초과합니다. 크롭 영역은 최소 1픽셀이어야 합니다.',
    }
  }

  return { isValid: true, error: null }
}
