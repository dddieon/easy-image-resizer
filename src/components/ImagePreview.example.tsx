/**
 * ImagePreview 컴포넌트 사용 예제
 *
 * 이 파일은 ImagePreview 컴포넌트를 실제로 사용하는 방법을 보여줍니다.
 */

import { useState } from 'react'
import { ImagePreview } from './ImagePreview'
import { loadImage } from '../utils/imageUtils'

export function ImagePreviewExample() {
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [topCrop, setTopCrop] = useState(0)
  const [bottomCrop, setBottomCrop] = useState(0)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const loadedImage = await loadImage(file)
      setImage(loadedImage)
      setTopCrop(0)
      setBottomCrop(0)
    } catch (error) {
      console.error('이미지 로딩 실패:', error)
    }
  }

  const handleBoundaryDrag = (y: number, target: 'top' | 'bottom') => {
    if (target === 'top') {
      setTopCrop(y)
    } else {
      setBottomCrop(y)
    }
  }

  return (
    <div>
      <h1>이미지 미리보기 예제</h1>
      <input type='file' accept='image/*' onChange={handleFileChange} />

      {image && (
        <div>
          <p>
            이미지 크기: {image.width} x {image.height}
          </p>
          <div style={{ marginBottom: '20px' }}>
            <label>
              상단 크롭 값:{' '}
              <input
                type='number'
                value={topCrop}
                onChange={(e) => setTopCrop(Number(e.target.value))}
                min={0}
                max={image.height - bottomCrop - 1}
              />
            </label>
            <br />
            <label>
              하단 크롭 값:{' '}
              <input
                type='number'
                value={bottomCrop}
                onChange={(e) => setBottomCrop(Number(e.target.value))}
                min={0}
                max={image.height - topCrop - 1}
              />
            </label>
          </div>
          <p style={{ color: '#666', fontSize: '14px' }}>
            💡 팁: 빨간 경계선을 마우스로 드래그하여 크롭 값을 조정할 수
            있습니다.
          </p>
          <ImagePreview
            image={image}
            topCropValue={topCrop}
            bottomCropValue={bottomCrop}
            onBoundaryDrag={handleBoundaryDrag}
          />
        </div>
      )}
    </div>
  )
}
