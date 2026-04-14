import { useState, useEffect } from 'react'
import {
  loadPresets,
  savePreset,
  deletePreset,
  type CropPreset,
} from '../utils/presetStorage'

export interface PresetManagerProps {
  currentTopCrop: number
  currentBottomCrop: number
  onLoadPreset: (topCrop: number, bottomCrop: number) => void
}

/**
 * 크롭 프리셋 관리 컴포넌트
 */
export function PresetManager({
  currentTopCrop,
  currentBottomCrop,
  onLoadPreset,
}: PresetManagerProps) {
  const [presets, setPresets] = useState<CropPreset[]>([])
  const [presetName, setPresetName] = useState('')
  const [showSaveForm, setShowSaveForm] = useState(false)

  // 컴포넌트 마운트 시 프리셋 로드
  useEffect(() => {
    setPresets(loadPresets())
  }, [])

  // 프리셋 저장
  const handleSave = () => {
    if (!presetName.trim()) {
      alert('프리셋 이름을 입력해주세요')
      return
    }
    savePreset(presetName, currentTopCrop, currentBottomCrop)
    setPresets(loadPresets())
    setPresetName('')
    setShowSaveForm(false)
  }

  // 프리셋 삭제
  const handleDelete = (id: string) => {
    if (confirm('이 프리셋을 삭제하시겠습니까?')) {
      deletePreset(id)
      setPresets(loadPresets())
    }
  }

  // 프리셋 불러오기
  const handleLoad = (preset: CropPreset) => {
    onLoadPreset(preset.topCrop, preset.bottomCrop)
  }

  return (
    <div
      style={{
        marginTop: '20px',
        padding: '15px',
        border: '1px solid #ddd',
        borderRadius: '4px',
      }}
    >
      <h3 style={{ marginTop: 0 }}>크롭 프리셋</h3>

      {/* 저장 버튼 */}
      {!showSaveForm && (
        <button
          onClick={() => setShowSaveForm(true)}
          style={{
            padding: '8px 16px',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            marginBottom: '10px',
          }}
        >
          현재 값 저장
        </button>
      )}

      {/* 저장 폼 */}
      {showSaveForm && (
        <div style={{ marginBottom: '15px' }}>
          <input
            type='text'
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder='프리셋 이름'
            style={{ padding: '8px', marginRight: '10px', width: '200px' }}
          />
          <button
            onClick={handleSave}
            style={{
              padding: '8px 16px',
              backgroundColor: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              marginRight: '5px',
            }}
          >
            저장
          </button>
          <button
            onClick={() => {
              setShowSaveForm(false)
              setPresetName('')
            }}
            style={{
              padding: '8px 16px',
              backgroundColor: '#999',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            취소
          </button>
        </div>
      )}

      {/* 프리셋 목록 */}
      {presets.length === 0 ? (
        <p style={{ color: '#666' }}>저장된 프리셋이 없습니다</p>
      ) : (
        <div>
          {presets.map((preset) => (
            <div
              key={preset.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px',
                marginBottom: '5px',
                backgroundColor: '#f5f5f5',
                borderRadius: '4px',
              }}
            >
              <div>
                <strong>{preset.name}</strong>
                <span style={{ marginLeft: '10px', color: '#666' }}>
                  상단: {preset.topCrop}px, 하단: {preset.bottomCrop}px
                </span>
              </div>
              <div>
                <button
                  onClick={() => handleLoad(preset)}
                  style={{
                    padding: '5px 10px',
                    backgroundColor: '#2196F3',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    marginRight: '5px',
                  }}
                >
                  불러오기
                </button>
                <button
                  onClick={() => handleDelete(preset.id)}
                  style={{
                    padding: '5px 10px',
                    backgroundColor: '#f44336',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                >
                  삭제
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
