/**
 * ActionButtons 컴포넌트의 Props 인터페이스
 */
export interface ActionButtonsProps {
  /** 크롭 버튼 활성화 여부 */
  canCrop: boolean
  /** 다운로드 버튼 활성화 여부 */
  canDownload: boolean
  /** 크롭 실행 핸들러 */
  onCrop: () => void
  /** 다운로드 핸들러 */
  onDownload: () => void
}

/**
 * 액션 버튼 컴포넌트
 *
 * 크롭 실행 버튼과 다운로드 버튼을 제공합니다.
 * 각 버튼은 조건에 따라 활성화/비활성화됩니다.
 *
 * Requirements: 6.1, 7.1
 */
export function ActionButtons({
  canCrop,
  canDownload,
  onCrop,
  onDownload,
}: ActionButtonsProps) {
  return (
    <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
      <button
        onClick={onCrop}
        disabled={!canCrop}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          backgroundColor: canCrop ? '#4CAF50' : '#cccccc',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: canCrop ? 'pointer' : 'not-allowed',
        }}
      >
        크롭 실행
      </button>

      <button
        onClick={onDownload}
        disabled={!canDownload}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          backgroundColor: canDownload ? '#2196F3' : '#cccccc',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: canDownload ? 'pointer' : 'not-allowed',
        }}
      >
        다운로드
      </button>
    </div>
  )
}
