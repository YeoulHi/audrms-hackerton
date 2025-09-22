# Audrms Notion 변환기 플러그인

**Obsidian 문서를 Notion 형식으로 변환하고 이미지를 추출하는 플러그인**

이 플러그인은 Obsidian 마크다운 문서를 Notion에서 사용할 수 있는 형식으로 변환하며, 문서에서 사용하는 이미지를 별도 폴더로 추출하는 기능을 제공합니다.

## 주요 기능

### 📝 Notion 문법 변환
- 마크다운 문서를 Notion에서 인식할 수 있는 형식으로 변환
- 제목, 목록, 코드 블록, 텍스트 서식 등 다양한 요소 지원
- 변환된 문서는 새로운 파일로 저장됨

### 🖼️ 이미지 추출 및 내보내기
- 문서에서 사용되는 모든 이미지 파일을 자동으로 찾아냄
- 이미지를 지정된 폴더로 복사하여 별도 관리
- 이미지 경로 설정을 통한 유연한 파일 관리

### ⚙️ 사용자 설정
- 이미지 입력 경로 설정 (기본: `attachments`)
- 이미지 출력 경로 설정 (기본: `output`)
- 실시간 설정 변경 및 저장

## 설치 방법

### 개발 환경에서 플러그인 컴파일
```bash
# 의존성 설치
npm install

# 개발 모드 실행 (자동 컴파일)
npm run dev

# 프로덕션 빌드
npm run build
```

### Obsidian에 플러그인 설치
1. 컴파일된 파일들을 Obsidian 플러그인 폴더로 복사
2. `main.js`, `manifest.json` 파일을 `VaultFolder/.obsidian/plugins/audrms-plugin-hackathon/` 폴더에 복사
3. Obsidian 설정에서 플러그인 활성화

## 사용 방법

### 1. Notion 변환 실행
- **명령어**: `audrms-Notion-Converter`
- **단축키**: 설정에서 지정 가능
- 활성 문서를 Notion 형식으로 변환하여 새 파일 생성

### 2. 이미지 내보내기
- **명령어**: `현재 페이지 이미지 내보내기`
- 문서에서 사용되는 이미지를 지정된 폴더로 복사

### 3. 설정 변경
- **설정 탭**: Obsidian 설정 → 커뮤니티 플러그인 → Audrms Plugin
- 이미지 입력/출력 경로 설정 가능

## 변환 규칙

### 지원되는 마크다운 요소
- **제목**: `# 제목` → `heading_1: 제목`
- **코드 블록**: ```language → `code_block: language`
- **목록**: `- 항목` → `bulleted_list_item: 항목`
- **텍스트 서식**: `**굵은글씨**` → `bold: 굵은글씨`
- **링크**: `[텍스트](URL)` → `link: 텍스트 (URL)`
- **인용문**: `> 내용` → `quote: 내용`
- **구분선**: `---` → `divider`

## 오류 처리

플러그인은 다음과 같은 상황에서 적절한 오류 메시지를 표시합니다:
- 활성 문서가 없는 경우
- 추출할 이미지가 없는 경우
- 파일 접근 권한 오류
- 복사 중 발생하는 오류

## 기술 정보

### 개발 환경
- **TypeScript**: 타입 안정성을 위한 정적 타입 검사
- **Node.js**: v16 이상 필요
- **Obsidian API**: 최신 플러그인 API 사용

### 파일 구조
```
src/
├── main.ts              # 플러그인 메인 로직
├── manifest.json        # 플러그인 메타데이터
└── package.json         # 프로젝트 설정
```

### 의존성
- **esbuild**: 빠른 TypeScript 컴파일
- **obsidian**: Obsidian 플러그인 API
- **typescript**: 타입 검사 및 컴파일

## 문제 해결

### 플러그인이 로드되지 않는 경우
1. `main.js`와 `manifest.json`이 올바른 위치에 있는지 확인
2. `npm run build`로 다시 컴파일
3. Obsidian 재시작

### 변환 결과가 이상한 경우
1. 원본 마크다운 문법 확인
2. 설정된 이미지 경로 확인
3. 콘솔 로그에서 자세한 오류 메시지 확인

## 기여 방법

이 프로젝트는 해커톤에서 개발된 플러그인입니다. 개선 제안이나 버그 리포트는 이슈를 통해 알려주세요.

## 라이선스

MIT License

## API 문서

Obsidian 플러그인 API 문서: https://github.com/obsidianmd/obsidian-api
