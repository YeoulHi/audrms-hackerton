# 📋 Obsidian 플러그인 개발 규칙

## 🎯 프로젝트 개요

이 문서는 Obsidian → Notion 이미지 문법 변환기 플러그인 개발 시 준수해야 할 규칙들을 정의합니다. 일관된 코드 스타일과 아키텍처를 유지하여 품질 높은 플러그인을 개발하는 것을 목표로 합니다.

---

## 🏗️ 아키텍처 원칙

### 1. 단일 책임 원칙 (SRP)
- **파일별 책임**: 각 파일은 하나의 주요 기능만 담당
- **메서드별 책임**: 각 메서드는 하나의 명확한 작업만 수행
- **클래스별 책임**: 각 클래스는 관련된 기능들만 그룹화

### 2. 의존성 관리
- **내부 의존성**: 동일 패키지 내 모듈들 간에만 의존
- **외부 의존성**: Obsidian API와 TypeScript 표준 라이브러리만 사용
- **순환 의존성 금지**: 모듈 간 순환 참조 절대 금지

### 3. 오류 처리 전략
- **방어적 프로그래밍**: 모든 public 메서드에 오류 처리 포함
- **사용자 친화적 메시지**: 기술적 오류 대신 이해하기 쉬운 메시지 제공
- **안정성 우선**: 오류 발생 시 전체 시스템 중단 방지

---

## 💻 코드 스타일 규칙

### 1. TypeScript 규칙
```typescript
// ✅ 좋은 예시
interface UserSettings {
  outputFolder: string;
  enableFeature: boolean;
}

const DEFAULT_SETTINGS: UserSettings = {
  outputFolder: 'attachments',
  enableFeature: true
}

// ❌ 피해야 할 예시
interface settings {
  output_folder: string;
  enable_feature: boolean;
}
```

### 2. 네이밍 컨벤션

#### 클래스와 인터페이스
- **PascalCase**: `NotionConverterPlugin`, `ImageProcessor`
- **의미 중심**: 기능과 역할을 명확히 표현
- **접미사**: Plugin, Service, Manager, Handler 등 역할 표시

#### 메서드와 함수
- **camelCase**: `extractImages()`, `convertToNotionSyntax()`
- **동사 중심**: 작업의 동작을 명확히 표현
- **직관적 이름**: `getDocumentContent()`, `createNotionFile()`

#### 변수와 상수
- **camelCase**: `activeFile`, `imagePath`
- **의미 명확**: `obsidianImagePattern` (camelCase)
- **상수**: `OBSIDIAN_IMAGE_PATTERN` (SCREAMING_SNAKE_CASE)

#### 정규 표현식 패턴
```typescript
// ✅ 좋은 예시
const OBSIDIAN_IMAGE_PATTERN = /!\[\[([^\]]+)\]\]/g;
const MARKDOWN_IMAGE_PATTERN = /!\[([^\]]*)\]\(([^)]+)\)/g;
const IMAGE_EXTENSIONS = /\.(png|jpg|jpeg|gif|svg|webp)$/i;
```

### 3. 들여쓰기와 포맷팅
- **탭**: 4칸 공백 (스페이스)
- **줄 길이**: 100자 이내 권장
- **빈 줄**: 논리적 구분을 위해 적절히 사용
- **주석**: 복잡한 로직 위에 한국어 주석 필수

### 4. import 문 정렬
```typescript
// ✅ 좋은 예시
import { App, Plugin, Notice, TFile } from 'obsidian';
import { MarkdownView, PluginSettingTab, Setting } from 'obsidian';
```

---

## 📁 파일 구조 규칙

### 1. 폴더 구조
```
obsidian-sample-plugin/
├── manifest.json          # 플러그인 메타데이터
├── main.ts               # 메인 플러그인 로직
├── package.json          # 프로젝트 설정
├── tsconfig.json         # TypeScript 설정
├── docs/                 # 문서화 파일들
│   ├── prd.md           # 프로젝트 요구사항
│   ├── prd_v0.md        # 상세 요구사항
│   ├── prd_v1.md        # 1단계 작업 계획
│   └── v2.md            # 2단계 개발 설계
├── styles.css           # CSS 스타일 (옵션)
└── esbuild.config.mjs   # 빌드 설정
```

### 2. 파일명 규칙
- **main.ts**: 플러그인 진입점, 핵심 로직만 포함
- **문서 파일**: 소문자 + 언더스코어 (prd_v1.md)
- **설정 파일**: camelCase (esbuild.config.mjs)

---

## 📝 문서화 규칙

### 1. 코드 주석
```typescript
/**
 * 활성 문서의 내용을 읽어오는 메서드
 * @returns 문서 내용 문자열 또는 null (파일이 없는 경우)
 */
async getDocumentContent(): Promise<string | null> {
  // 1. 활성 파일 확인
  const activeFile = this.app.workspace.getActiveFile();
  if (!activeFile) {
    new Notice('활성 문서를 찾을 수 없습니다');
    return null;
  }
  // ... 나머지 코드
}
```

### 2. 한국어 주석 필수
- **함수 목적**: 한 문장으로 기능 설명
- **복잡한 로직**: 단계별로 설명
- **파라미터/반환값**: @param, @returns 태그 사용

### 3. 문서화 파일
- **prd.md**: 프로젝트 개요와 전체 요구사항
- **prd_v1.md**: 1단계 작업 상세 계획
- **v2.md**: 2단계 구현 상세 설계
- **README.md**: 사용자 가이드 (배포 시)

---

## 🔧 개발 워크플로우

### 1. 개발 단계
1. **기획**: 요구사항 분석 및 문서화 (prd.md)
2. **설계**: 상세 구현 계획 수립 (v2.md)
3. **구현**: 코드 작성 및 테스트
4. **검증**: 컴파일 및 기능 테스트
5. **문서화**: 코드 주석 및 사용자 가이드

### 2. Git 커밋 규칙
```bash
# ✅ 좋은 커밋 메시지
git commit -m "feat: 이미지 추출 기능 구현

- 정규 표현식 패턴 추가
- extractImages() 메서드 구현
- TypeScript 컴파일 테스트 완료"

# ❌ 피해야 할 메시지
git commit -m "코드 추가"
```

### 3. 브랜치 전략
- **master**: 안정적인 릴리즈 버전
- **develop**: 개발 중인 기능들
- **feature/기능명**: 새로운 기능 개발
- **bugfix/이슈명**: 버그 수정

---

## 🧪 테스트 규칙

### 1. 단위 테스트
- **핵심 메서드**: 모든 public 메서드에 대한 테스트 작성
- **에러 케이스**: 예외 상황에 대한 테스트 포함
- **경계값 테스트**: null, undefined, 빈 문자열 등

### 2. 통합 테스트
- **전체 워크플로우**: 이미지 추출 → 변환 → 파일 생성 전체 과정
- **실제 데이터**: 실제 Obsidian 문서 파일 사용
- **사용자 시나리오**: 실제 사용 패턴 시뮬레이션

### 3. 수동 테스트
- **커맨드 팔레트**: 명령어 실행 확인
- **설정 탭**: 설정 저장/불러오기 확인
- **에러 처리**: 다양한 오류 상황 테스트

---

## 📊 품질 관리

### 1. 코드 리뷰 체크리스트
- [ ] 네이밍이 직관적인가?
- [ ] 주석이 충분한가?
- [ ] 에러 처리가 적절한가?
- [ ] TypeScript 타입이 올바른가?
- [ ] 성능상 문제가 없는가?
- [ ] 보안상 문제가 없는가?

### 2. 정적 분석
- **TypeScript 컴파일**: 오류 및 경고 확인
- **린팅**: 코드 스타일 일관성 확인
- **타입 체크**: 모든 타입 안전성 검증

### 3. 성능 고려사항
- **메모리 누수**: 큰 파일 처리 시 메모리 관리
- **무한 루프**: 정규식 매칭에서 무한 루프 방지
- **시간 초과**: 긴 작업에 타임아웃 설정

---

## 🔐 보안 규칙

### 1. 입력 검증
- **파일 경로**: 안전한 경로만 접근 허용
- **사용자 입력**: SQL 인젝션 등 공격 방지
- **외부 데이터**: 검증되지 않은 데이터 사용 금지

### 2. 권한 관리
- **파일 접근**: 필요한 파일에만 접근
- **시스템 리소스**: 최소 권한 원칙 적용
- **사용자 데이터**: 개인정보 보호

### 3. 외부 의존성
- **업데이트**: 정기적인 보안 업데이트 확인
- **취약점**: 알려진 취약점 패치 적용
- **대안 검토**: 불필요한 의존성 제거

---

## 🚀 배포 규칙

### 1. 릴리즈 준비
- **테스트 완료**: 모든 기능 테스트 통과
- **문서화 완료**: 사용자 가이드 작성
- **코드 정리**: 불필요한 코드 및 주석 제거

### 2. 버전 관리
- **Semantic Versioning**: MAJOR.MINOR.PATCH
- **변경 로그**: 각 버전의 변경사항 문서화
- **마이그레이션**: 이전 버전 호환성 고려

### 3. 사용자 지원
- **이슈 트래킹**: GitHub 이슈 활용
- **사용자 가이드**: 명확하고 상세한 설명
- **피드백 수집**: 사용자 경험 개선

---

## 📚 학습 리소스

### 1. Obsidian 개발 문서
- [Obsidian API 문서](https://docs.obsidian.md)
- [플러그인 개발 가이드](https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines)
- [커뮤니티 플러그인](https://github.com/obsidianmd/obsidian-releases)

### 2. TypeScript
- [TypeScript 핸드북](https://www.typescriptlang.org/docs/)
- [정규 표현식 가이드](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)

### 3. 프로젝트 문서
- **docs/prd.md**: 프로젝트 요구사항
- **docs/prd_v1.md**: 1단계 작업 계획
- **docs/v2.md**: 2단계 구현 설계
- **README.md**: 사용자 사용법 (작성 예정)

---

## 🔄 규칙 업데이트

이 규칙은 프로젝트 발전에 따라 업데이트될 수 있습니다:

1. **정기 검토**: 분기별 규칙 검토 및 개선
2. **팀 합의**: 변경사항은 팀 전체 합의 후 적용
3. **문서화**: 모든 변경사항을 문서화하고 공유
4. **이행 기간**: 새로운 규칙 적용 시 충분한 적응 기간 제공

---

*이 규칙은 프로젝트의 품질과 일관성을 유지하기 위해 작성되었습니다.*
*모든 개발자는 이 규칙을 숙지하고 준수해야 합니다.*
