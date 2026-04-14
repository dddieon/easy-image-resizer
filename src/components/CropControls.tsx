import { type ChangeEvent } from 'react'

/**
 * CropControls 컴포넌트의 Props 인터페이스
 */
export interface CropControlsProps {
  /** 상단 크롭 값 (픽셀) */
  topCropValue: number
  /** 하단 크롭 값 (픽셀) */
  bottomCropValue: number
  /** 상단 크롭 값 변경 핸들러 */
  onTopCropChange: (value: number) => void
  /** 하단 크롭 값 변경 핸들러 */
  onBottomCropChange: (value: number) => void
  /** 유효성 검사 오류 메시지 (null이면 오류 없음) */
  validationError: string | null
}

/**
 * 크롭 컨트롤 컴포넌트
 *
 * 상단과 하단 크롭 값을 입력할 수 있는 숫자 입력 필드를 제공합니다.
 * 유효성 검사 오류가 있으면 오류 메시지를 표시합니다.
 *
 * Requirements: 2.1, 2.2, 2.5, 5.1, 5.2, 5.3
 */
export function CropControls({
  topCropValue,
  bottomCropValue,
  onTopCropChange,
  onBottomCropChange,
  validationError,
}: CropControlsProps) {
  /**
   * 상단 크롭 입력 변경 핸들러
   */
  const handleTopCropChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10)
    // NaN 체크: 빈 문자열이나 유효하지 않은 입력은 0으로 처리
    onTopCropChange(isNaN(value) ? 0 : value)
  }

  /**
   * 하단 크롭 입력 변경 핸들러
   */
  const handleBottomCropChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10)
    // NaN 체크: 빈 문자열이나 유효하지 않은 입력은 0으로 처리
    onBottomCropChange(isNaN(value) ? 0 : value)
  }

  return (
    <div style={{ marginTop: '20px' }}>
      <div style={{ marginBottom: '10px' }}>
        <label htmlFor='top-crop'>
          <strong>상단 크롭 (픽셀):</strong>
        </label>
        <input
          id='top-crop'
          type='number'
          min='0'
          value={topCropValue}
          onChange={handleTopCropChange}
          style={{ marginLeft: '10px', width: '100px' }}
        />
      </div>

      <div style={{ marginBottom: '10px' }}>
        <label htmlFor='bottom-crop'>
          <strong>하단 크롭 (픽셀):</strong>
        </label>
        <input
          id='bottom-crop'
          type='number'
          min='0'
          value={bottomCropValue}
          onChange={handleBottomCropChange}
          style={{ marginLeft: '10px', width: '100px' }}
        />
      </div>

      {/* 유효성 검사 오류 메시지 표시 */}
      {validationError && (
        <div
          style={{
            color: 'red',
            marginTop: '10px',
            padding: '10px',
            border: '1px solid red',
            borderRadius: '4px',
            backgroundColor: '#ffeeee',
          }}
        >
          {validationError}
        </div>
      )}
    </div>
  )
}
