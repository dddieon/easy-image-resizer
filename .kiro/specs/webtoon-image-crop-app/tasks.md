# Implementation Plan: Webtoon Image Crop App

## Overview

This plan implements a React + TypeScript single-page application for cropping webtoon images with pixel-perfect accuracy. The implementation uses Canvas API for image processing, vanilla-extract for styling, and follows a component-based architecture with minimal dependencies. The app provides real-time preview with draggable boundary lines and validates all user inputs.

## Tasks

- [x] 1. Set up project structure and dependencies
  - Initialize Vite React TypeScript project
  - Install vanilla-extract and fast-check dependencies
  - Configure Vitest and React Testing Library
  - Set up basic project structure with src/components directory
  - _Requirements: 8.1, 8.2, 8.3, 8.5, 8.7_

- [ ] 2. Create core TypeScript interfaces and types
  - Define AppState interface with all state properties
  - Define component prop interfaces (ImageUploadProps, CropControlsProps, ImagePreviewProps, ActionButtonsProps)
  - Define data models (ImageFile, CroppedImageFile, CropRegion, BoundaryLines)
  - Define event models (ImageUploadEvent, CropValueChangeEvent, CropExecutionEvent)
  - _Requirements: 8.2, 9.1, 9.3_

- [x] 3. Implement Canvas API utility functions
  - [x] 3.1 Create image loading utility function
    - Implement loadImage function that takes a File and returns Promise<HTMLImageElement>
    - Handle FileReader and Image loading with proper error handling
    - _Requirements: 1.2, 6.2_

  - [x] 3.2 Create image cropping utility function
    - Implement cropImage function using Canvas API
    - Calculate newHeight as originalHeight - topCrop - bottomCrop
    - Use drawImage with correct source and destination parameters
    - Return data URL in PNG format
    - _Requirements: 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 7.3, 7.4_

  - [ ]\* 3.3 Write property test for pixel-perfect round trip
    - **Property 9: Pixel-Perfect Round Trip**
    - **Validates: Requirements 6.6, 6.7, 7.4**

- [ ] 4. Implement validation logic
  - Create validateCropValues function that checks topCrop >= 0, bottomCrop >= 0, and topCrop + bottomCrop < imageHeight
  - Return ValidationResult with isValid boolean and error message
  - _Requirements: 5.1, 5.2, 5.3_

- [ ]\* 4.1 Write property test for validation logic
  - **Property 7: Validation Enables/Disables Crop Button**
  - **Validates: Requirements 5.4, 5.5**

- [ ] 5. Create ImageUpload component
  - Implement file input with accept attribute for image types
  - Handle file selection and call loadImage utility
  - Pass loaded HTMLImageElement to parent via onImageLoad callback
  - Display error messages for invalid files or load failures
  - _Requirements: 1.1, 1.2_

- [ ] 6. Create CropControls component
  - Render two number input fields for topCropValue and bottomCropValue
  - Display current values from props
  - Call onTopCropChange and onBottomCropChange on input changes
  - Display validation error message if present
  - Style input fields with vanilla-extract
  - _Requirements: 2.1, 2.2, 2.5, 5.1, 5.2, 5.3_

- [x] 7. Create ImagePreview component with Canvas rendering
  - [x] 7.1 Implement basic canvas rendering
    - Create canvas element with ref
    - Render original image on canvas when image prop changes
    - Calculate canvas display size while maintaining aspect ratio
    - _Requirements: 1.3, 3.1, 3.5_

  - [x] 7.2 Implement boundary lines rendering
    - Draw top boundary line at y = topCropValue
    - Draw bottom boundary line at y = imageHeight - bottomCropValue
    - Draw semi-transparent overlay on regions to be removed
    - Clearly distinguish Crop_Region from removed areas
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  - [ ]\* 7.3 Write property test for preview updates
    - **Property 2: Crop Value Changes Update Preview**
    - **Validates: Requirements 2.3, 2.4, 3.2, 3.3**

  - [ ]\* 7.4 Write property test for aspect ratio preservation
    - **Property 3: Aspect Ratio Preservation**
    - **Validates: Requirements 3.5**

  - [x] 7.5 Implement drag interaction handlers
    - Add mousedown handler on boundary lines to start dragging
    - Add mousemove handler to update crop values during drag
    - Add mouseup handler to end dragging
    - Convert screen coordinates to image coordinates with proper scaling
    - Constrain drag positions to valid ranges
    - Add hover cursor styling to indicate draggable lines
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [ ]\* 7.6 Write property test for drag updates
    - **Property 5: Boundary Drag Updates State**
    - **Validates: Requirements 4.2, 4.3, 4.4**

  - [ ]\* 7.7 Write property test for drag constraints
    - **Property 6: Drag Constraint Enforcement**
    - **Validates: Requirements 4.5**

- [ ] 8. Create ActionButtons component
  - Render crop execution button with enabled/disabled state based on canCrop prop
  - Render download button with enabled/disabled state based on canDownload prop
  - Call onCrop and onDownload callbacks on button clicks
  - Style buttons with vanilla-extract
  - _Requirements: 6.1, 7.1_

- [ ]\* 8.1 Write property test for download button state
  - **Property 10: Download Button State**
  - **Validates: Requirements 7.2**

- [x] 9. Implement main App component with state management
  - [x] 9.1 Set up React state
    - Initialize all AppState properties (originalImage, croppedImage, topCropValue, bottomCropValue, isDragging, dragTarget, validationError)
    - Initialize crop values to 0
    - _Requirements: 1.4, 1.5, 9.2_

  - [x] 9.2 Implement image upload handler
    - Create handleImageUpload function that loads image and resets state
    - Set originalImage, reset crop values to 0, clear croppedImage
    - _Requirements: 1.2, 1.3, 1.4, 1.5_

  - [ ]\* 9.3 Write property test for image loading initialization
    - **Property 1: Image Loading Initializes State**
    - **Validates: Requirements 1.2, 1.3, 1.4, 1.5**

  - [x] 9.4 Implement crop value change handlers
    - Create handleTopCropChange that updates topCropValue and runs validation
    - Create handleBottomCropChange that updates bottomCropValue and runs validation
    - Update validationError state based on validation result
    - _Requirements: 2.3, 2.4, 5.1, 5.2, 5.3, 5.4, 5.5_

  - [x] 9.5 Implement boundary drag handler
    - Create handleBoundaryDrag that updates crop values from drag position
    - Update isDragging and dragTarget state
    - Call validation after drag updates
    - _Requirements: 4.2, 4.3, 4.4, 4.5_

  - [x] 9.6 Implement crop execution handler
    - Create executeCrop function that calls cropImage utility
    - Store result in croppedImage state as data URL
    - _Requirements: 6.2, 6.3, 6.4, 6.5, 6.6, 6.7_

  - [ ]\* 9.7 Write property test for crop calculation
    - **Property 8: Crop Calculation Correctness**
    - **Validates: Requirements 6.2, 6.3, 6.4, 6.5**

  - [x] 9.8 Implement download handler
    - Create downloadImage function that creates download link from croppedImage data URL
    - Trigger browser download with filename "cropped-webtoon.png"
    - _Requirements: 7.3, 7.4, 7.5_

  - [ ]\* 9.9 Write property test for PNG generation
    - **Property 11: PNG Generation**
    - **Validates: Requirements 7.3, 7.5**

  - [x] 9.10 Compose all components in App render
    - Render ImageUpload, CropControls, ImagePreview, and ActionButtons
    - Pass all necessary props and callbacks
    - Calculate derived values (canCrop, canDownload)
    - _Requirements: 8.3, 9.1_

- [ ] 10. Create vanilla-extract styles
  - Create CSS modules for each component using vanilla-extract
  - Style layout, inputs, buttons, canvas container, and boundary lines
  - Add hover states for draggable boundary lines
  - Ensure responsive design and proper spacing
  - _Requirements: 8.5, 4.1_

- [ ]\* 11. Write unit tests for UI elements and edge cases
  - Test upload button exists
  - Test input fields exist and accept numeric values
  - Test crop and download buttons exist
  - Test negative value rejection
  - Test exceeding image height rejection
  - Test complete workflow: upload → set values → crop → download
  - Test drag interaction with mouse events
  - _Requirements: 1.1, 2.1, 2.2, 5.1, 5.2, 5.3, 6.1, 7.1_

- [ ] 12. Final integration and testing checkpoint
  - Ensure all components are properly wired together
  - Verify all validation logic works correctly
  - Test with various image sizes and formats
  - Ensure all tests pass
  - Ask the user if questions arise

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The implementation follows a bottom-up approach: utilities → components → integration
- All Canvas API operations maintain pixel-perfect accuracy without compression
