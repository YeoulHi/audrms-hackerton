import { App, Notice, Plugin, PluginSettingTab, Setting, TFile } from 'obsidian';

// 플러그인 설정 인터페이스: Notion 변환기 설정을 정의합니다
interface NotionConverterSettings {
	inputPath: string;    // 현재 이미지 경로
	outputPath: string;   // 내보낼 이미지 경로
}

// 기본 설정값: 플러그인의 기본 설정을 지정합니다
const DEFAULT_NOTION_SETTINGS: NotionConverterSettings = {
	inputPath: '',        // 기본값: 비어있음 (상대 경로 사용)
	outputPath: 'output'  // 기본값: 'output' 폴더
}

// 메인 플러그인 클래스: Obsidian 플러그인의 기본 클래스에서 상속받습니다
export default class NotionConverterPlugin extends Plugin {
	settings: NotionConverterSettings;

	async onload() {
		// 플러그인 설정 로드: 저장된 설정을 불러옵니다
		await this.loadSettings();

		// 설정 탭 추가: 사용자 설정을 위한 탭을 등록합니다
		this.addSettingTab(new NotionConverterSettingTab(this.app, this));

		// 이미지 내보내기 명령어 추가: 커맨드 팔레트에서 실행할 수 있는 명령어를 등록합니다
		this.addCommand({
			id: 'export-images',
			name: '현재 페이지 이미지 내보내기',
			callback: () => {
				this.convertImagesToNotion();
			}
		});

		// Notion 변환 명령어 추가: 커맨드 팔레트에서 실행할 수 있는 명령어를 등록합니다
		this.addCommand({
			id: 'audrms-notion-converter',
			name: 'audrms-Notion-Converter',
			callback: () => {
				this.convertToNotion();
			}
		});
	}

	onunload() {

	}

	// Notion 변환: 활성 문서를 Notion 문법에 맞게 변환하여 새 파일로 저장합니다
	async convertToNotion() {
		// 활성 문서 확인: 현재 편집 중인 문서가 있는지 확인합니다
		const activeFile = this.app.workspace.getActiveFile();
		if (!activeFile) {
			new Notice('활성 문서가 없습니다');
			return;
		}

		try {
			// 문서 내용 읽기: 활성 문서의 전체 내용을 가져옵니다
			const content = await this.app.vault.read(activeFile);

			// Notion 변환 실행: 선택된 규칙에 따라 마크다운을 변환합니다
			const convertedContent = this.applyNotionConversionRules(content);

			// 새 파일로 저장: 변환된 내용을 새 파일로 저장합니다
			await this.saveAsNewFile(activeFile, convertedContent);

			// 성공 알림: 사용자에게 변환 완료를 알립니다
			new Notice('Notion 변환 완료! 새 파일이 생성되었습니다.');

		} catch (error) {
			// 오류 처리: 변환 중 발생한 오류를 사용자에게 알립니다
			new Notice(`변환 중 오류 발생: ${error.message}`);
			console.error('Notion 변환 오류:', error);
		}
	}

	// Notion 변환 규칙 적용: 마크다운 내용을 Notion 문법에 맞게 변환합니다
	applyNotionConversionRules(content: string): string {
		// 변환 규칙 적용: 선택된 옵션에 따라 차례로 변환을 진행합니다
		let converted = content;

		// 1. 코드 블록 변환 (먼저 처리 - 다른 규칙과 충돌 방지)
		converted = this.convertCodeBlocks(converted);

		// 2. 제목 변환 (옵션 A: 표준 제목 변환)
		converted = this.convertHeadings(converted);

		// 3. 리스트 변환 (옵션 B: 연속 리스트를 단일 블록으로)
		converted = this.convertLists(converted);

		// 4. 텍스트 서식 변환 (옵션 B: 일부 서식만 변환)
		converted = this.convertTextFormatting(converted);

		// 5. 기타 요소 변환
		converted = this.convertOtherElements(converted);

		return converted;
	}

	// 코드 블록 변환: 마크다운 코드 블록을 Notion 형식으로 변환합니다
	convertCodeBlocks(content: string): string {
		// 코드 블록 패턴 매칭: ```언어 또는 ``` 형태의 코드 블록을 찾습니다
		return content.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, language, code) => {
			// 코드 블록을 Notion 코드 블록 형식으로 변환합니다
			const lang = language || 'text';
			return `code_block: ${lang}\n${code.trim()}\n`;
		});
	}

	// 제목 변환: 마크다운 제목을 Notion heading으로 변환합니다
	convertHeadings(content: string): string {
		// 제목 패턴을 Notion heading으로 변환합니다
		return content
			.replace(/^# (.*$)/gm, 'heading_1: $1')
			.replace(/^## (.*$)/gm, 'heading_2: $1')
			.replace(/^### (.*$)/gm, 'heading_3: $1')
			.replace(/^#### (.*$)/gm, 'heading_3: $1')
			.replace(/^##### (.*$)/gm, 'heading_3: $1')
			.replace(/^###### (.*$)/gm, 'heading_3: $1');
	}

	// 리스트 변환: 마크다운 리스트를 Notion 리스트로 변환합니다
	convertLists(content: string): string {
		// 불릿 리스트 변환: - 또는 *로 시작하는 항목들을 bulleted_list_item으로 변환
		let converted = content.replace(/^[ \t]*[-*] (.*$)/gm, 'bulleted_list_item: $1');

		// 번호 리스트 변환: 1. 2. 형태의 항목들을 numbered_list_item으로 변환
		converted = converted.replace(/^[ \t]*\d+\. (.*$)/gm, 'numbered_list_item: $1');

		return converted;
	}

	// 텍스트 서식 변환: 마크다운 서식을 Notion 서식으로 변환합니다
	convertTextFormatting(content: string): string {
		// 굵은 글씨 변환: **텍스트**를 bold로 변환
		let converted = content.replace(/\*\*(.*?)\*\*/g, 'bold: $1');

		// 기울임꼴 변환: *텍스트*를 italic으로 변환
		converted = converted.replace(/(?<!\*)\*(?!\*)([^*]+?)(?<!\*)\*(?!\*)/g, 'italic: $1');

		return converted;
	}

	// 기타 요소 변환: 링크, 인용문, 구분선 등을 변환합니다
	convertOtherElements(content: string): string {
		// 링크 변환: [텍스트](URL)을 link로 변환
		let converted = content.replace(/\[([^\]]+)\]\(([^)]+)\)/g, 'link: $1 ($2)');

		// 인용문 변환: > 내용 형태를 quote로 변환
		converted = converted.replace(/^[ \t]*> (.*$)/gm, 'quote: $1');

		// 구분선 변환: --- 또는 *** 형태를 divider로 변환
		converted = converted.replace(/^[ \t]*[-*_]{3,}[ \t]*$/gm, 'divider');

		return converted;
	}

	// 새 파일로 저장: 변환된 내용을 새 파일로 저장합니다
	async saveAsNewFile(originalFile: TFile, content: string) {
		// 새 파일명 생성: 원본 파일명에 _notion 접미사 추가
		const fileName = originalFile.basename + '_notion.md';
		const filePath = originalFile.path.replace(originalFile.name, fileName);

		try {
			// 새 파일 생성: vault에 새 파일을 생성합니다
			const newFile = await this.app.vault.create(filePath, content);

			// 새 파일 열기: 생성된 파일을 편집기에서 열어줍니다
			await this.app.workspace.getLeaf().openFile(newFile);

			console.log(`새 파일 생성 완료: ${filePath}`);

		} catch (error) {
			// 파일 생성 실패 시 오류 처리
			console.error('새 파일 생성 실패:', error);
			throw new Error(`파일 생성 실패: ${filePath}`);
		}
	}

	// 현재 페이지 이미지 내보내기: 활성 문서에서 이미지를 추출하여 지정된 경로로 복사합니다
	convertImagesToNotion() {
		const activeFile = this.app.workspace.getActiveFile();
		if (!activeFile) {
			new Notice('활성 문서가 없습니다');
			return;
		}

		// 문서 내용 읽어오기
		this.app.vault.read(activeFile).then(content => {
			const imagePaths = this.extractImages(content);
			if (imagePaths.length === 0) {
				new Notice('추출할 이미지가 없습니다');
				return;
			}

			// 추출된 이미지 정보 표시
			new Notice(`${imagePaths.length}개 이미지 발견: ${imagePaths.join(', ')}`);
			console.log('추출된 이미지들:', imagePaths);

			// 실제 파일 복사 실행
			this.exportImages(imagePaths);
		}).catch(error => {
			new Notice(`문서 읽기 오류: ${error.message}`);
			console.error('문서 읽기 오류:', error);
		});
	}

	// 이미지 추출 메서드: 문서 내용에서 ![[이미지.png]] 패턴을 찾아 파일명을 추출합니다
	extractImages(content: string): string[] {
		const regex = /!\[\[([^\]]+)\]\]/g;
		const images: string[] = [];
		let match;

		while ((match = regex.exec(content)) !== null) {
			images.push(match[1]);
		}

		return images;
	}

	// 파일 경로 처리 메서드: 입력 경로와 이미지 이름을 결합하여 완전한 경로를 생성합니다
	resolveImagePath(imageName: string): string {
		if (this.settings.inputPath && this.settings.inputPath.trim()) {
			return `${this.settings.inputPath.trim()}/${imageName}`;
		}
		return imageName; // 상대 경로 그대로 사용
	}

	// 이미지 파일 내보내기 메서드: 추출된 이미지들을 지정된 출력 경로로 복사합니다
	async exportImages(imagePaths: string[]) {
		const outputPath = (this.settings.outputPath && this.settings.outputPath.trim())
			? this.settings.outputPath.trim()
			: 'output';

		let successCount = 0;
		let errorCount = 0;

		// 출력 폴더가 존재하는지 확인하고 생성 시도
		try {
			const outputExists = await this.app.vault.adapter.exists(outputPath);
			if (!outputExists) {
				await this.app.vault.adapter.mkdir(outputPath);
				console.log(`출력 폴더 생성: ${outputPath}`);
			}
		} catch (error) {
			new Notice(`출력 폴더 생성 실패: ${outputPath}`);
			console.error('출력 폴더 생성 오류:', error);
			return;
		}

		// 각 이미지 파일을 복사
		for (const imagePath of imagePaths) {
			try {
				const sourcePath = this.resolveImagePath(imagePath);
				const targetPath = `${outputPath}/${imagePath}`;

				// 파일 존재 여부 확인
				const sourceExists = await this.app.vault.adapter.exists(sourcePath);
				if (!sourceExists) {
					console.warn(`원본 파일 없음: ${sourcePath}`);
					errorCount++;
					continue;
				}

				// 파일 복사 실행
				await this.app.vault.adapter.copy(sourcePath, targetPath);
				successCount++;
				console.log(`파일 복사 완료: ${sourcePath} → ${targetPath}`);

			} catch (error) {
				console.error(`파일 복사 실패: ${imagePath}`, error);
				errorCount++;

				// 사용자에게 오류 알림 (너무 많으면 마지막에만)
				if (errorCount === 1) {
					new Notice(`파일 복사 중 오류 발생: ${imagePath}`);
				}
			}
		}

		// 최종 결과 알림
		if (successCount > 0 && errorCount === 0) {
			new Notice(`${successCount}개 이미지 복사 완료!`);
		} else if (successCount > 0 && errorCount > 0) {
			new Notice(`${successCount}개 성공, ${errorCount}개 실패`);
		} else if (errorCount > 0) {
			new Notice(`${errorCount}개 파일 복사 실패`);
		}
	}

	async loadSettings() {
		// 기본 설정과 저장된 설정을 병합하여 로드합니다
		this.settings = Object.assign({}, DEFAULT_NOTION_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}

// 플러그인 설정 탭: 사용자가 플러그인 설정을 변경할 수 있는 인터페이스를 제공합니다
class NotionConverterSettingTab extends PluginSettingTab {
	plugin: NotionConverterPlugin;

	constructor(app: App, plugin: NotionConverterPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const {containerEl} = this;

		containerEl.empty();

		// 현재 이미지 경로 설정: 이미지 파일이 위치한 기본 경로를 지정합니다
		new Setting(containerEl)
			.setName('현재 이미지 경로')
			.setDesc('이미지 파일이 위치한 기본 경로를 지정합니다')
			.addText(text => text
				.setPlaceholder('attachments')
				.setValue(this.plugin.settings.inputPath || '')
				.onChange(async (value) => {
					this.plugin.settings.inputPath = value;
					await this.plugin.saveSettings();
				}));

		// 내보낼 이미지 경로 설정: 복사할 대상 폴더를 지정합니다
		new Setting(containerEl)
			.setName('내보낼 이미지 경로')
			.setDesc('복사할 대상 폴더를 지정합니다')
			.addText(text => text
				.setPlaceholder('output')
				.setValue(this.plugin.settings.outputPath || 'output')
				.onChange(async (value) => {
					this.plugin.settings.outputPath = value;
					await this.plugin.saveSettings();
				}));
	}

	// Notion 변환: 활성 문서를 Notion 문법에 맞게 변환하여 새 파일로 저장합니다
	async convertToNotion() {
		// 활성 문서 확인: 현재 편집 중인 문서가 있는지 확인합니다
		const activeFile = this.app.workspace.getActiveFile();
		if (!activeFile) {
			new Notice('활성 문서가 없습니다');
			return;
		}

		try {
			// 문서 내용 읽기: 활성 문서의 전체 내용을 가져옵니다
			const content = await this.app.vault.read(activeFile);

			// Notion 변환 실행: 선택된 규칙에 따라 마크다운을 변환합니다
			const convertedContent = this.applyNotionConversionRules(content);

			// 새 파일로 저장: 변환된 내용을 새 파일로 저장합니다
			await this.saveAsNewFile(activeFile, convertedContent);

			// 성공 알림: 사용자에게 변환 완료를 알립니다
			new Notice('Notion 변환 완료! 새 파일이 생성되었습니다.');

		} catch (error) {
			// 오류 처리: 변환 중 발생한 오류를 사용자에게 알립니다
			new Notice(`변환 중 오류 발생: ${error.message}`);
			console.error('Notion 변환 오류:', error);
		}
	}

	// Notion 변환 규칙 적용: 마크다운 내용을 Notion 문법에 맞게 변환합니다
	applyNotionConversionRules(content: string): string {
		// 변환 규칙 적용: 선택된 옵션에 따라 차례로 변환을 진행합니다
		let converted = content;

		// 1. 코드 블록 변환 (먼저 처리 - 다른 규칙과 충돌 방지)
		converted = this.convertCodeBlocks(converted);

		// 2. 제목 변환 (옵션 A: 표준 제목 변환)
		converted = this.convertHeadings(converted);

		// 3. 리스트 변환 (옵션 B: 연속 리스트를 단일 블록으로)
		converted = this.convertLists(converted);

		// 4. 텍스트 서식 변환 (옵션 B: 일부 서식만 변환)
		converted = this.convertTextFormatting(converted);

		// 5. 기타 요소 변환
		converted = this.convertOtherElements(converted);

		return converted;
	}

	// 코드 블록 변환: 마크다운 코드 블록을 Notion 형식으로 변환합니다
	convertCodeBlocks(content: string): string {
		// 코드 블록 패턴 매칭: ```언어 또는 ``` 형태의 코드 블록을 찾습니다
		return content.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, language, code) => {
			// 코드 블록을 Notion 코드 블록 형식으로 변환합니다
			const lang = language || 'text';
			return `code_block: ${lang}\n${code.trim()}\n`;
		});
	}

	// 제목 변환: 마크다운 제목을 Notion heading으로 변환합니다
	convertHeadings(content: string): string {
		// 제목 패턴을 Notion heading으로 변환합니다
		return content
			.replace(/^# (.*$)/gm, 'heading_1: $1')
			.replace(/^## (.*$)/gm, 'heading_2: $1')
			.replace(/^### (.*$)/gm, 'heading_3: $1')
			.replace(/^#### (.*$)/gm, 'heading_3: $1')
			.replace(/^##### (.*$)/gm, 'heading_3: $1')
			.replace(/^###### (.*$)/gm, 'heading_3: $1');
	}

	// 리스트 변환: 마크다운 리스트를 Notion 리스트로 변환합니다
	convertLists(content: string): string {
		// 불릿 리스트 변환: - 또는 *로 시작하는 항목들을 bulleted_list_item으로 변환
		let converted = content.replace(/^[ \t]*[-*] (.*$)/gm, 'bulleted_list_item: $1');

		// 번호 리스트 변환: 1. 2. 형태의 항목들을 numbered_list_item으로 변환
		converted = converted.replace(/^[ \t]*\d+\. (.*$)/gm, 'numbered_list_item: $1');

		return converted;
	}

	// 텍스트 서식 변환: 마크다운 서식을 Notion 서식으로 변환합니다
	convertTextFormatting(content: string): string {
		// 굵은 글씨 변환: **텍스트**를 bold로 변환
		let converted = content.replace(/\*\*(.*?)\*\*/g, 'bold: $1');

		// 기울임꼴 변환: *텍스트*를 italic으로 변환
		converted = converted.replace(/(?<!\*)\*(?!\*)([^*]+?)(?<!\*)\*(?!\*)/g, 'italic: $1');

		return converted;
	}

	// 기타 요소 변환: 링크, 인용문, 구분선 등을 변환합니다
	convertOtherElements(content: string): string {
		// 링크 변환: [텍스트](URL)을 link로 변환
		let converted = content.replace(/\[([^\]]+)\]\(([^)]+)\)/g, 'link: $1 ($2)');

		// 인용문 변환: > 내용 형태를 quote로 변환
		converted = converted.replace(/^[ \t]*> (.*$)/gm, 'quote: $1');

		// 구분선 변환: --- 또는 *** 형태를 divider로 변환
		converted = converted.replace(/^[ \t]*[-*_]{3,}[ \t]*$/gm, 'divider');

		return converted;
	}

	// 새 파일로 저장: 변환된 내용을 새 파일로 저장합니다
	async saveAsNewFile(originalFile: TFile, content: string) {
		// 새 파일명 생성: 원본 파일명에 _notion 접미사 추가
		const fileName = originalFile.basename + '_notion.md';
		const filePath = originalFile.path.replace(originalFile.name, fileName);

		try {
			// 새 파일 생성: vault에 새 파일을 생성합니다
			const newFile = await this.app.vault.create(filePath, content);

			// 새 파일 열기: 생성된 파일을 편집기에서 열어줍니다
			await this.app.workspace.getLeaf().openFile(newFile);

			console.log(`새 파일 생성 완료: ${filePath}`);

		} catch (error) {
			// 파일 생성 실패 시 오류 처리
			console.error('새 파일 생성 실패:', error);
			throw new Error(`파일 생성 실패: ${filePath}`);
		}
	}
}
