import { type ChangeEvent } from 'react'
import { loadImage } from '../utils/imageUtils'

/**
 * ImageUpload 컴포넌트의 Props 인터페이스
 */
export interface ImageUploadProps {
  /** 이미지들이 로드되었을 때 호출되는 콜백 */
  onImagesLoad: (images: HTMLImageElement[], filenames: string[]) => void
}

/**
 * 이미지 업로드 컴포넌트
 *
 * 사용자가 여러 이미지 파일을 선택할 수 있는 파일 입력 필드를 제공합니다.
 * 선택된 이미지들을 로드하고 부모 컴포넌트에 전달합니다.
 *
 * Requirements: 1.1, 1.2
 */
export function ImageUpload({ onImagesLoad }: ImageUploadProps) {
  /**
   * 파일 선택 핸들러
   *
   * 사용자가 파일들을 선택하면 호출됩니다.
   * loadImage 유틸리티를 사용하여 모든 이미지를 로드하고
   * 성공 시 onImagesLoad 콜백을 호출합니다.
   */
  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    // 모든 파일이 이미지인지 검증
    const invalidFiles = Array.from(files).filter(
      (file) => !file.type.startsWith('image/'),
    )
    if (invalidFiles.length > 0) {
      alert('유효한 이미지 파일만 선택해주세요 (PNG, JPEG, WebP)')
      return
    }

    try {
      // 모든 이미지 로드
      const images: HTMLImageElement[] = []
      const filenames: string[] = []

      for (const file of Array.from(files)) {
        const image = await loadImage(file)
        images.push(image)
        filenames.push(file.name)
      }

      onImagesLoad(images, filenames)
    } catch (error) {
      console.error('이미지 로딩 실패:', error)
      alert('이미지를 로드하는데 실패했습니다. 다시 시도해주세요.')
    }
  }

  return (
    <div>
      <label htmlFor='image-upload'>
        <strong>이미지 업로드:</strong>
      </label>
      <input
        id='image-upload'
        type='file'
        accept='image/*'
        multiple
        onChange={handleFileChange}
        style={{ marginLeft: '10px' }}
      />
    </div>
  )
}
