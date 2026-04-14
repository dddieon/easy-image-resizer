/**
 * ZIP 파일 생성 유틸리티
 */

import JSZip from 'jszip'

/**
 * 여러 이미지를 ZIP 파일로 묶어서 다운로드합니다
 */
export async function downloadAsZip(
  images: { dataUrl: string; filename: string }[],
): Promise<void> {
  const zip = new JSZip()

  // 각 이미지를 ZIP에 추가
  for (const { dataUrl, filename } of images) {
    // data URL에서 base64 데이터 추출
    const base64Data = dataUrl.split(',')[1]
    zip.file(filename, base64Data, { base64: true })
  }

  // ZIP 파일 생성
  const blob = await zip.generateAsync({ type: 'blob' })

  // 다운로드 트리거
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'cropped-images.zip'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(link.href)
}
