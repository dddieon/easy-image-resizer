# Requirements Document

## Introduction

웹툰 이미지 크롭 웹앱은 사용자가 웹툰 이미지를 업로드하고 상단과 하단에서 지정한 픽셀만큼 정확하게 잘라낼 수 있는 React + TypeScript 기반의 단일 페이지 애플리케이션입니다. 이 도구는 Canvas API를 사용하여 픽셀 단위의 정확한 크롭을 제공하며, 실시간 미리보기와 드래그 인터랙션을 통해 직관적인 사용자 경험을 제공합니다.

## Glossary

- **Application**: 웹툰 이미지 크롭 웹앱 시스템
- **User**: 웹툰 이미지를 크롭하려는 사용자
- **Canvas_API**: 브라우저의 HTML5 Canvas API
- **Crop_Region**: 이미지에서 유지될 영역 (원본 높이 - n - m)
- **Top_Crop_Value**: 이미지 상단에서 제거할 픽셀 수 (n)
- **Bottom_Crop_Value**: 이미지 하단에서 제거할 픽셀 수 (m)
- **Boundary_Line**: 미리보기에서 크롭 영역을 표시하는 드래그 가능한 선
- **Preview**: 크롭 영역이 시각적으로 표시된 이미지 미리보기

## Requirements

### Requirement 1: 이미지 업로드

**User Story:** As a User, I want to upload a webtoon image file, so that I can crop it

#### Acceptance Criteria

1. THE Application SHALL provide an image upload button
2. WHEN a User selects an image file, THE Application SHALL load the image into memory
3. WHEN an image is loaded, THE Application SHALL display the Preview with the original image
4. WHEN an image is loaded, THE Application SHALL initialize Top_Crop_Value to 0
5. WHEN an image is loaded, THE Application SHALL initialize Bottom_Crop_Value to 0

### Requirement 2: 크롭 값 입력

**User Story:** As a User, I want to input pixel values for top and bottom cropping, so that I can specify the exact crop region

#### Acceptance Criteria

1. THE Application SHALL provide an input field for Top_Crop_Value
2. THE Application SHALL provide an input field for Bottom_Crop_Value
3. WHEN a User enters a value in the Top_Crop_Value input field, THE Application SHALL update the Preview immediately
4. WHEN a User enters a value in the Bottom_Crop_Value input field, THE Application SHALL update the Preview immediately
5. THE Application SHALL display Top_Crop_Value and Bottom_Crop_Value as numeric values

### Requirement 3: 실시간 미리보기

**User Story:** As a User, I want to see a real-time preview of the crop region, so that I can verify the crop before applying it

#### Acceptance Criteria

1. WHEN an image is loaded, THE Application SHALL display the Preview with visual Boundary_Lines
2. WHEN Top_Crop_Value changes, THE Application SHALL update the top Boundary_Line position immediately
3. WHEN Bottom_Crop_Value changes, THE Application SHALL update the bottom Boundary_Line position immediately
4. THE Application SHALL visually distinguish the Crop_Region from the areas to be removed
5. THE Preview SHALL maintain the original image aspect ratio

### Requirement 4: 드래그 인터랙션

**User Story:** As a User, I want to drag the boundary lines with my mouse, so that I can adjust crop values intuitively

#### Acceptance Criteria

1. WHEN a User hovers over a Boundary_Line, THE Application SHALL indicate that the line is draggable
2. WHEN a User drags the top Boundary_Line, THE Application SHALL update Top_Crop_Value in real-time
3. WHEN a User drags the bottom Boundary_Line, THE Application SHALL update Bottom_Crop_Value in real-time
4. WHEN a Boundary_Line is dragged, THE Application SHALL update the corresponding input field value
5. WHILE a User is dragging a Boundary_Line, THE Application SHALL constrain the line position to valid pixel values

### Requirement 5: 입력 유효성 검사

**User Story:** As a User, I want the application to prevent invalid crop values, so that I don't create invalid images

#### Acceptance Criteria

1. IF Top_Crop_Value is less than 0, THEN THE Application SHALL reject the input and display an error message
2. IF Bottom_Crop_Value is less than 0, THEN THE Application SHALL reject the input and display an error message
3. IF Top_Crop_Value plus Bottom_Crop_Value is greater than or equal to the image height, THEN THE Application SHALL reject the input and display an error message
4. WHEN invalid values are entered, THE Application SHALL disable the crop execution button
5. WHEN all values are valid, THE Application SHALL enable the crop execution button

### Requirement 6: 이미지 크롭 실행

**User Story:** As a User, I want to execute the crop operation, so that I can generate the final cropped image

#### Acceptance Criteria

1. THE Application SHALL provide a crop execution button
2. WHEN a User clicks the crop execution button with valid inputs, THE Application SHALL use Canvas_API to crop the image
3. WHEN cropping, THE Application SHALL calculate newHeight as originalHeight minus Top_Crop_Value minus Bottom_Crop_Value
4. WHEN cropping, THE Application SHALL calculate cropY as Top_Crop_Value
5. WHEN cropping, THE Application SHALL maintain the original image width
6. WHEN cropping, THE Application SHALL perform pixel-accurate cropping without resizing
7. WHEN cropping, THE Application SHALL perform pixel-accurate cropping without compression

### Requirement 7: 이미지 다운로드

**User Story:** As a User, I want to download the cropped image as PNG, so that I can save the result

#### Acceptance Criteria

1. THE Application SHALL provide a download button
2. WHEN a cropped image exists, THE Application SHALL enable the download button
3. WHEN a User clicks the download button, THE Application SHALL generate a PNG file from the cropped image
4. WHEN generating PNG, THE Application SHALL preserve the exact pixel data without compression
5. WHEN a User clicks the download button, THE Application SHALL trigger a file download with a descriptive filename

### Requirement 8: 기술 스택 준수

**User Story:** As a Developer, I want the application to use specified technologies, so that it meets the technical requirements

#### Acceptance Criteria

1. THE Application SHALL be implemented using React
2. THE Application SHALL be implemented using TypeScript
3. THE Application SHALL be a single page application
4. THE Application SHALL use Canvas_API for image processing
5. THE Application SHALL use vanilla-extract for CSS styling
6. THE Application SHALL minimize the use of additional libraries
7. WHEN built with Vite React TypeScript project configuration, THE Application SHALL run without dependency issues

### Requirement 9: 코드 구조

**User Story:** As a Developer, I want the code to be simple and maintainable, so that it's easy to understand and modify

#### Acceptance Criteria

1. THE Application SHALL use minimal component separation
2. THE Application SHALL use React state for state management
3. THE Application SHALL have a simple code structure
4. THE Application SHALL include no unnecessary libraries
