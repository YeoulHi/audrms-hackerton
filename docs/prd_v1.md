# 📋 1단계: 기본 설정 상세 작업 계획

## 🎯 목표
프로젝트의 기본 설정을 완료하여 개발 준비를 마치기

**소요 시간**: 30분  
**난이도**: Easy  
**완료 조건**: manifest.json 업데이트 및 main.ts 정리 완료

---

## 📝 세부 작업 체크리스트

### 1. manifest.json 설정 업데이트 (10분)

#### 1.1 기본 정보 업데이트
- [ ] `id` 변경: "sample-plugin" → "Obsidian-audrms-hackerton"
- [ ] `name` 변경: "Sample Plugin" → "Obsidian-audrms-hackerton"
- [ ] `description` 변경: 기존 설명 → "Obsidian 문서의 이미지 문법을 Notion에서 사용할 수 있는 형태로 변환합니다"

#### 1.2 버전 및 호환성 정보
- [ ] `version` 확인: "1.0.0" (유지)
- [ ] `minAppVersion` 확인: "0.15.0" (유지)
- [ ] `author` 변경: "Obsidian" → "사용자 이름"
- [ ] `authorUrl` 제거 또는 개인 GitHub URL로 변경

#### 1.3 기타 설정
- [ ] `fundingUrl` 제거 (개인 프로젝트이므로)
- [ ] `isDesktopOnly` 확인: true (데스크탑 전용으로 설정)

### 2. main.ts 파일 정리 (15분)

#### 2.1 클래스명 및 인터페이스명 변경
- [ ] `MyPluginSettings` → `NotionConverterSettings`
- [ ] `DEFAULT_SETTINGS` → `DEFAULT_NOTION_SETTINGS`
- [ ] `MyPlugin` → `NotionConverterPlugin`
- [ ] `SampleModal` → `NotionConverterModal`
- [ ] `SampleSettingTab` → `NotionConverterSettingTab`

#### 2.2 불필요한 코드 제거
- [ ] 리본 아이콘 관련 코드 제거 (단순화를 위해)
- [ ] 상태바 아이템 관련 코드 제거
- [ ] 복잡한 명령어 예제 제거 (단순 명령어만 유지)

#### 2.3 기본 구조 정리
- [ ] `onload()` 메서드에서 `loadSettings()` 호출 확인
- [ ] `onunload()` 메서드 정리 (비워두기)
- [ ] `loadSettings()` 및 `saveSettings()` 메서드 유지

### 3. 설정 인터페이스 단순화 (5분)

#### 3.1 설정 항목 정의
- [ ] `mySetting` → `outputFolder` (향후 확장을 위한 설정)
- [ ] 기본값: "attachments" 또는 빈 문자열

#### 3.2 설정 탭 정리
- [ ] 설정 설명 업데이트
- [ ] 플레이스홀더 텍스트 변경

---

## 🔧 구현 코드 예시

### manifest.json (완료예시)
```json
{
  "id": "obsidian-notion-converter",
  "name": "Notion 문법 변환기", 
  "version": "1.0.0",
  "minAppVersion": "0.15.0",
  "description": "Obsidian 문서의 이미지 문법을 Notion에서 사용할 수 있는 형태로 변환합니다",
  "author": "사용자 이름",
  "isDesktopOnly": false
}
```

### main.ts 기본 구조 (완료예시)
```typescript
interface NotionConverterSettings {
  outputFolder: string;
}

const DEFAULT_NOTION_SETTINGS: NotionConverterSettings = {
  outputFolder: "attachments"
}

export default class NotionConverterPlugin extends Plugin {
  settings: NotionConverterSettings;

  async onload() {
    await this.loadSettings();
    // 명령어 등록은 2단계에서 진행
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_NOTION_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}
```

---

## ✅ 완료 확인사항

- [ ] manifest.json의 모든 항목이 업데이트됨
- [ ] main.ts의 클래스명과 인터페이스명이 변경됨
- [ ] 불필요한 예제 코드가 제거됨
- [ ] 기본 구조가 깔끔하게 정리됨
- [ ] TypeScript 컴파일 에러가 없는지 확인

---

## 📝 작업 노트

- **주의사항**: main.ts의 모든 sample 코드를 제거하지 말고, 필요한 기본 구조는 유지
- **확인 방법**: `npm run build`로 컴파일 에러 확인
- **백업**: 변경 전 원본 파일 백업 권장

다음 단계(2단계: 이미지 추출)로 넘어가기 전에 이 단계가 완전히 완료되어야 합니다.