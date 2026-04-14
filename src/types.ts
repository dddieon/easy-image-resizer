/**
 * 애플리케이션의 메인 상태 인터페이스
 */
export interface AppState {
  /** 원본 이미지 객체 (업로드된 이미지) */
  originalImage: HTMLImageElement | null
  /** 크롭된 이미지의 Data URL (PNG 형식) */
  croppedImage: string | null
  /** 상단에서 제거할 픽셀 수 */
  topCropValue: number
  /** 하단에서 제거할 픽셀 수 */
  bottomCropValue: number
  /** 현재 드래그 중인지 여부 */
  isDragging: boolean
  /** 드래그 중인 경계선 타겟 ('top' 또는 'bottom') */
  dragTarget: 'top' | 'bottom' | null
  /** 유효성 검사 오류 메시지 */
  validationError: string | null
}
