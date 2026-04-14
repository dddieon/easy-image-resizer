/**
 * 크롭 프리셋 로컬스토리지 관리 유틸리티
 */

export interface CropPreset {
  id: string
  name: string
  topCrop: number
  bottomCrop: number
  createdAt: number
}

const STORAGE_KEY = 'crop-presets'

/**
 * 모든 프리셋을 로컬스토리지에서 불러옵니다
 */
export function loadPresets(): CropPreset[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('프리셋 로드 실패:', error)
    return []
  }
}

/**
 * 새 프리셋을 저장합니다
 */
export function savePreset(
  name: string,
  topCrop: number,
  bottomCrop: number,
): CropPreset {
  const presets = loadPresets()
  const newPreset: CropPreset = {
    id: Date.now().toString(),
    name,
    topCrop,
    bottomCrop,
    createdAt: Date.now(),
  }
  presets.push(newPreset)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(presets))
  return newPreset
}

/**
 * 프리셋을 삭제합니다
 */
export function deletePreset(id: string): void {
  const presets = loadPresets()
  const filtered = presets.filter((p) => p.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
}
