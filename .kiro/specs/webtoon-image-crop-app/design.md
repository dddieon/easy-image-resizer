# Design Document: Webtoon Image Crop App

## Overview

웹툰 이미지 크롭 웹앱은 사용자가 웹툰 이미지의 상단과 하단을 픽셀 단위로 정확하게 잘라낼 수 있는 단일 페이지 React 애플리케이션입니다. 이 애플리케이션은 Canvas API를 사용하여 무손실 이미지 처리를 제공하며, 실시간 미리보기와 드래그 가능한 경계선을 통해 직관적인 사용자 경험을 제공합니다.

핵심 기능:

- 이미지 파일 업로드 및 로딩
- 상단/하단 크롭 값 입력 (픽셀 단위)
- 실시간 미리보기 with 드래그 가능한 경계선
- 입력 유효성 검사
- Canvas API 기반 픽셀 정확 크롭
- PNG 형식 다운로드

기술 스택: React, TypeScript, Vite, vanilla-extract, Canvas API

## Architecture

### System Architecture

```mermaid
graph TD
    A[User] -->|Upload Image| B[App Component]
    A -->|Input Crop Values| B
    A -->|Drag Boundaries| B
    A -->|Execute Crop| B
    A -->|Download| B

    B -->|State Management| C[React State]
    B -->|Image Processing| D[Canvas API]
    B -->|Styling| E[vanilla-extract CSS]

    C -->|Image Data| F[ImageState]
    C -->|Crop Values| G[CropState]
    C -->|UI State| H[UIState]

    D -->|Load Image| I[Image Loading]
    D -->|Crop Image| J[Image Cropping]
    D -->|Export PNG| K[PNG Generation]
```

### Component Architecture

단일 페이지 애플리케이션으로 최소한의 컴포넌트 분리를 사용합니다:

```mermaid
graph TD
    A[App] --> B[ImageUpload]
    A --> C[CropControls]
    A --> D[ImagePreview]
    A --> E[ActionButtons]

    C --> C1[TopCropInput]
    C --> C2[BottomCropInput]

    D --> D1[Canvas Element]
    D --> D2[Boundary Lines]

    E --> E1[Crop Button]
    E --> E2[Download Button]
```

## Components and Interfaces

### Core Components

#### 1. App Component

메인 애플리케이션 컴포넌트로 모든 상태를 관리합니다.

**State:**

```typescript
interface AppState {
  originalImage: HTMLImageElement | null
  croppedImage: string | null // Data URL
  topCropValue: number
  bottomCropValue: number
  isDragging: boolean
  dragTarget: 'top' | 'bottom' | null
  validationError: string | null
}
```

**Key Methods:**

- `handleImageUpload(file: File): void` - 이미지 파일을 로드하고 상태를 초기화
- `handleTopCropChange(value: number): void` - 상단 크롭 값 업데이트 및 유효성 검사
- `handleBottomCropChange(value: number): void` - 하단 크롭 값 업데이트 및 유효성 검사
- `handleBoundaryDrag(y: number, target: 'top' | 'bottom'): void` - 경계선 드래그 처리
- `executeCrop(): void` - Canvas API를 사용하여 이미지 크롭 실행
- `downloadImage(): void` - 크롭된 이미지를 PNG로 다운로드

#### 2. ImageUpload Component

이미지 파일 업로드를 처리합니다.

**Props:**

```typescript
interface ImageUploadProps {
  onImageLoad: (image: HTMLImageElement) => void
}
```

#### 3. CropControls Component

크롭 값 입력 필드를 렌더링합니다.

**Props:**

```typescript
interface CropControlsProps {
  topCropValue: number
  bottomCropValue: number
  onTopCropChange: (value: number) => void
  onBottomCropChange: (value: number) => void
  validationError: string | null
}
```

#### 4. ImagePreview Component

이미지 미리보기와 드래그 가능한 경계선을 렌더링합니다.

**Props:**

```typescript
interface ImagePreviewProps {
  image: HTMLImageElement | null
  topCropValue: number
  bottomCropValue: number
  onBoundaryDrag: (y: number, target: 'top' | 'bottom') => void
}
```

**Rendering Logic:**

- Canvas 요소에 원본 이미지 렌더링
- 상단 경계선: y = topCropValue
- 하단 경계선: y = imageHeight - bottomCropValue
- 제거될 영역을 반투명 오버레이로 표시
- 유지될 영역(Crop_Region)을 명확하게 구분

#### 5. ActionButtons Component

크롭 실행 및 다운로드 버튼을 렌더링합니다.

**Props:**

```typescript
interface ActionButtonsProps {
  canCrop: boolean
  canDownload: boolean
  onCrop: () => void
  onDownload: () => void
}
```

### Canvas API Integration

#### Image Loading

```typescript
function loadImage(file: File): Promise<HTMLImageElement> {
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
```

#### Image Cropping

```typescript
function cropImage(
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

  // Draw cropped portion
  ctx.drawImage(
    image,
    0,
    topCrop, // Source x, y
    originalWidth,
    newHeight, // Source width, height
    0,
    0, // Dest x, y
    originalWidth,
    newHeight, // Dest width, height
  )

  return canvas.toDataURL('image/png')
}
```

### Validation Logic

```typescript
interface ValidationResult {
  isValid: boolean
  error: string | null
}

function validateCropValues(
  topCrop: number,
  bottomCrop: number,
  imageHeight: number,
): ValidationResult {
  if (topCrop < 0) {
    return { isValid: false, error: 'Top crop value must be >= 0' }
  }

  if (bottomCrop < 0) {
    return { isValid: false, error: 'Bottom crop value must be >= 0' }
  }

  if (topCrop + bottomCrop >= imageHeight) {
    return {
      isValid: false,
      error: 'Total crop exceeds image height',
    }
  }

  return { isValid: true, error: null }
}
```

### Drag Interaction Logic

```typescript
function handleMouseDown(e: React.MouseEvent, target: 'top' | 'bottom'): void {
  setIsDragging(true)
  setDragTarget(target)
}

function handleMouseMove(e: React.MouseEvent): void {
  if (!isDragging || !dragTarget) return

  const canvas = canvasRef.current
  if (!canvas) return

  const rect = canvas.getBoundingClientRect()
  const y = e.clientY - rect.top

  // Convert screen coordinates to image coordinates
  const scaleY = originalImage.height / rect.height
  const imageY = y * scaleY

  if (dragTarget === 'top') {
    const maxTop = originalImage.height - bottomCropValue - 1
    const newTopCrop = Math.max(0, Math.min(imageY, maxTop))
    handleTopCropChange(Math.round(newTopCrop))
  } else {
    const maxBottom = originalImage.height - topCropValue - 1
    const newBottomCrop = originalImage.height - imageY
    handleBottomCropChange(
      Math.max(0, Math.min(Math.round(newBottomCrop), maxBottom)),
    )
  }
}

function handleMouseUp(): void {
  setIsDragging(false)
  setDragTarget(null)
}
```

## Data Models

### Application State Model

```typescript
// Main application state
interface AppState {
  // Image data
  originalImage: HTMLImageElement | null
  croppedImageDataUrl: string | null

  // Crop parameters
  topCropValue: number // Pixels to remove from top
  bottomCropValue: number // Pixels to remove from bottom

  // UI state
  isDragging: boolean
  dragTarget: 'top' | 'bottom' | null
  validationError: string | null
}

// Derived values (computed from state)
interface DerivedState {
  imageWidth: number // originalImage.width
  imageHeight: number // originalImage.height
  cropRegionHeight: number // imageHeight - topCropValue - bottomCropValue
  canCrop: boolean // validationError === null && originalImage !== null
  canDownload: boolean // croppedImageDataUrl !== null
}
```

### File Model

```typescript
// Input file constraints
interface ImageFile {
  type: 'image/png' | 'image/jpeg' | 'image/webp'
  size: number // bytes
  data: ArrayBuffer
}

// Output file
interface CroppedImageFile {
  type: 'image/png'
  dataUrl: string
  filename: string // e.g., "cropped-image.png"
}
```

### Coordinate System

```typescript
// Image coordinate system (pixel-based)
interface ImageCoordinates {
  x: number // 0 to imageWidth - 1
  y: number // 0 to imageHeight - 1
}

// Crop region definition
interface CropRegion {
  x: number // Always 0 (full width)
  y: number // topCropValue
  width: number // imageWidth
  height: number // imageHeight - topCropValue - bottomCropValue
}

// Boundary line positions
interface BoundaryLines {
  top: number // topCropValue
  bottom: number // imageHeight - bottomCropValue
}
```

### Event Models

```typescript
// Image upload event
interface ImageUploadEvent {
  file: File
  timestamp: number
}

// Crop value change event
interface CropValueChangeEvent {
  type: 'top' | 'bottom'
  oldValue: number
  newValue: number
  source: 'input' | 'drag'
}

// Crop execution event
interface CropExecutionEvent {
  originalWidth: number
  originalHeight: number
  topCrop: number
  bottomCrop: number
  resultHeight: number
  timestamp: number
}
```

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property Reflection

After analyzing all acceptance criteria, I identified several areas of redundancy:

1. **Initialization properties (1.4, 1.5)** can be combined into a single property about initial state
2. **Preview update properties (2.3, 2.4, 3.2, 3.3)** all test the same behavior - that changing crop values updates the preview
3. **Drag synchronization (4.2, 4.3, 4.4)** can be combined - dragging updates both the value and the input field
4. **Button state properties (5.4, 5.5)** are inverse of each other and can be combined
5. **Cropping calculation properties (6.3, 6.4, 6.5)** all test aspects of the same crop calculation
6. **Pixel accuracy properties (6.6, 6.7, 7.4)** all test the same concern - no data loss during processing

The following properties represent the unique, non-redundant validation requirements:

### Property 1: Image Loading Initializes State

_For any_ valid image file, when loaded into the application, the initial state should have topCropValue = 0, bottomCropValue = 0, and the preview should display the original image.

**Validates: Requirements 1.2, 1.3, 1.4, 1.5**

### Property 2: Crop Value Changes Update Preview

_For any_ loaded image and any valid crop values (top, bottom), when either crop value changes, the preview should immediately reflect the new boundary line positions at y = topCropValue and y = imageHeight - bottomCropValue.

**Validates: Requirements 2.3, 2.4, 3.2, 3.3**

### Property 3: Aspect Ratio Preservation

_For any_ loaded image with aspect ratio r = width / height, the preview display should maintain the same aspect ratio r regardless of crop values.

**Validates: Requirements 3.5**

### Property 4: Visual Region Distinction

_For any_ loaded image with crop values, the preview should visually distinguish the crop region (pixels between topCropValue and imageHeight - bottomCropValue) from the regions to be removed.

**Validates: Requirements 3.4**

### Property 5: Boundary Drag Updates State

_For any_ boundary line (top or bottom) and any valid drag position y, dragging the boundary should update both the corresponding crop value and the input field value to reflect the new position.

**Validates: Requirements 4.2, 4.3, 4.4**

### Property 6: Drag Constraint Enforcement

_For any_ drag operation on a boundary line, the resulting crop value should be constrained such that: topCropValue >= 0, bottomCropValue >= 0, and topCropValue + bottomCropValue < imageHeight.

**Validates: Requirements 4.5**

### Property 7: Validation Enables/Disables Crop Button

_For any_ combination of crop values and image height, the crop execution button should be enabled if and only if: topCropValue >= 0 AND bottomCropValue >= 0 AND topCropValue + bottomCropValue < imageHeight.

**Validates: Requirements 5.4, 5.5**

### Property 8: Crop Calculation Correctness

_For any_ image with dimensions (width, height) and valid crop values (topCrop, bottomCrop), executing the crop should produce an image with dimensions (width, height - topCrop - bottomCrop) where the content starts at y = topCrop of the original image.

**Validates: Requirements 6.2, 6.3, 6.4, 6.5**

### Property 9: Pixel-Perfect Round Trip

_For any_ image and valid crop values, the pixel data in the cropped region should exactly match the corresponding pixel data in the original image without any scaling, interpolation, or compression artifacts.

**Validates: Requirements 6.6, 6.7, 7.4**

### Property 10: Download Button State

_For any_ application state, the download button should be enabled if and only if a cropped image exists (croppedImageDataUrl !== null).

**Validates: Requirements 7.2**

### Property 11: PNG Generation

_For any_ cropped image, clicking the download button should generate a PNG file with the exact pixel data from the cropped canvas and trigger a browser download with a descriptive filename.

**Validates: Requirements 7.3, 7.5**

### Property 12: Numeric Display Format

_For any_ crop values (topCropValue, bottomCropValue), the displayed values in the UI should be numeric (parseable as integers) and match the internal state values.

**Validates: Requirements 2.5**

### Property 13: Draggable Cursor Indication

_For any_ boundary line, when the user hovers over it, the cursor or visual state should indicate that the line is draggable.

**Validates: Requirements 4.1**

## Error Handling

### Input Validation Errors

**Negative Value Error:**

- Trigger: topCropValue < 0 OR bottomCropValue < 0
- Response: Display error message "Crop values must be non-negative"
- UI State: Disable crop execution button, highlight invalid input field

**Exceeds Image Height Error:**

- Trigger: topCropValue + bottomCropValue >= imageHeight
- Response: Display error message "Total crop exceeds image height. Crop region must be at least 1 pixel."
- UI State: Disable crop execution button, highlight both input fields

**Non-Numeric Input Error:**

- Trigger: User enters non-numeric characters
- Response: Prevent input or display error message "Please enter a valid number"
- UI State: Maintain previous valid value

### File Loading Errors

**Invalid File Type:**

- Trigger: User selects non-image file
- Response: Display error message "Please select a valid image file (PNG, JPEG, WebP)"
- UI State: Clear file input, maintain previous state

**File Load Failure:**

- Trigger: FileReader or Image loading fails
- Response: Display error message "Failed to load image. Please try again."
- UI State: Clear file input, reset to initial state

**Image Too Large:**

- Trigger: Image dimensions exceed browser Canvas limits (typically 32767px)
- Response: Display warning message "Image is very large and may cause performance issues"
- UI State: Allow user to proceed or cancel

### Canvas API Errors

**Canvas Creation Failure:**

- Trigger: Canvas context cannot be obtained
- Response: Display error message "Browser does not support required features"
- UI State: Disable crop functionality

**toDataURL Failure:**

- Trigger: Canvas.toDataURL() throws exception
- Response: Display error message "Failed to generate image. Please try again."
- UI State: Maintain cropped canvas, allow retry

### Download Errors

**Download Trigger Failure:**

- Trigger: Browser blocks download or download fails
- Response: Display error message "Download failed. Please check browser permissions."
- UI State: Maintain cropped image, allow retry

### Error Recovery

All errors should:

1. Display clear, user-friendly error messages
2. Maintain application state (don't crash)
3. Provide actionable next steps
4. Allow users to retry operations
5. Log errors to console for debugging

## Testing Strategy

### Overview

This application requires a dual testing approach combining unit tests for specific scenarios and property-based tests for comprehensive validation across all possible inputs.

### Property-Based Testing

**Framework:** fast-check (TypeScript property-based testing library)

**Configuration:**

- Minimum 100 iterations per property test
- Each test must reference its design document property using the tag format:
  ```typescript
  // Feature: webtoon-image-crop-app, Property 1: Image Loading Initializes State
  ```

**Test Categories:**

1. **State Initialization Tests**
   - Property 1: Image Loading Initializes State
   - Generate random valid image data
   - Verify initial crop values are 0

2. **Preview Update Tests**
   - Property 2: Crop Value Changes Update Preview
   - Generate random images and crop values
   - Verify preview boundary positions

3. **Aspect Ratio Tests**
   - Property 3: Aspect Ratio Preservation
   - Generate random images with various aspect ratios
   - Verify preview maintains aspect ratio

4. **Drag Interaction Tests**
   - Property 5: Boundary Drag Updates State
   - Property 6: Drag Constraint Enforcement
   - Generate random drag positions
   - Verify state updates and constraints

5. **Validation Tests**
   - Property 7: Validation Enables/Disables Crop Button
   - Generate random valid and invalid crop value combinations
   - Verify button state

6. **Crop Calculation Tests**
   - Property 8: Crop Calculation Correctness
   - Generate random images and crop values
   - Verify output dimensions and content position

7. **Pixel Accuracy Tests**
   - Property 9: Pixel-Perfect Round Trip
   - Generate random images with known pixel patterns
   - Verify exact pixel data preservation

8. **Download Tests**
   - Property 10: Download Button State
   - Property 11: PNG Generation
   - Generate random cropped images
   - Verify download functionality

**Generator Strategies:**

```typescript
// Image generator
const arbImage = fc.record({
  width: fc.integer({ min: 10, max: 1000 }),
  height: fc.integer({ min: 10, max: 1000 }),
  data: fc.uint8Array({ minLength: 100, maxLength: 1000 }),
})

// Valid crop values generator
const arbValidCropValues = (imageHeight: number) =>
  fc
    .record({
      topCrop: fc.integer({ min: 0, max: imageHeight - 2 }),
      bottomCrop: fc.integer({ min: 0, max: imageHeight - 2 }),
    })
    .filter(({ topCrop, bottomCrop }) => topCrop + bottomCrop < imageHeight)

// Invalid crop values generator (for edge cases)
const arbInvalidCropValues = (imageHeight: number) =>
  fc.oneof(
    fc.record({
      topCrop: fc.integer({ max: -1 }),
      bottomCrop: fc.integer({ min: 0, max: imageHeight }),
    }),
    fc.record({
      topCrop: fc.integer({ min: 0, max: imageHeight }),
      bottomCrop: fc.integer({ max: -1 }),
    }),
    fc
      .record({
        topCrop: fc.integer({ min: 0, max: imageHeight }),
        bottomCrop: fc.integer({ min: 0, max: imageHeight }),
      })
      .filter(({ topCrop, bottomCrop }) => topCrop + bottomCrop >= imageHeight),
  )
```

### Unit Testing

**Framework:** Vitest + React Testing Library

**Focus Areas:**

1. **UI Element Existence (Examples)**
   - Upload button exists (Req 1.1)
   - Top crop input field exists (Req 2.1)
   - Bottom crop input field exists (Req 2.2)
   - Crop execution button exists (Req 6.1)
   - Download button exists (Req 7.1)

2. **Edge Cases**
   - Negative crop values rejected (Req 5.1, 5.2)
   - Crop values exceeding image height rejected (Req 5.3)
   - Empty/null image handling
   - Zero-height crop region handling
   - Maximum image size handling

3. **Integration Tests**
   - Complete workflow: upload → set values → crop → download
   - Drag interaction with mouse events
   - Input field synchronization with drag
   - Error message display and clearing

4. **Component Rendering Tests**
   - Preview canvas renders correctly
   - Boundary lines render at correct positions
   - Visual distinction between crop and remove regions
   - Hover states on boundary lines

**Example Unit Tests:**

```typescript
describe('Image Upload', () => {
  it('should display upload button', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: /upload/i })).toBeInTheDocument();
  });

  it('should reject negative top crop value', () => {
    render(<App />);
    // Load image
    // Enter -5 in top crop input
    expect(screen.getByText(/must be non-negative/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /crop/i })).toBeDisabled();
  });
});
```

### Test Coverage Goals

- **Line Coverage:** > 90%
- **Branch Coverage:** > 85%
- **Function Coverage:** > 90%
- **Property Coverage:** 100% (all 13 properties tested)

### Testing Workflow

1. Run unit tests during development for fast feedback
2. Run property-based tests before commits
3. Run full test suite in CI/CD pipeline
4. Manual testing for visual/UX validation

### Manual Testing Checklist

- [ ] Upload various image formats (PNG, JPEG, WebP)
- [ ] Test with very large images (> 5000px)
- [ ] Test with very small images (< 100px)
- [ ] Drag boundaries smoothly across full range
- [ ] Verify visual feedback on hover
- [ ] Test keyboard input in crop value fields
- [ ] Verify downloaded PNG opens correctly in image viewers
- [ ] Test on different browsers (Chrome, Firefox, Safari)
- [ ] Test on different screen sizes
- [ ] Verify accessibility (keyboard navigation, screen readers)
