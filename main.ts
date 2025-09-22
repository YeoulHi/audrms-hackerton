import { App, Notice, Plugin, PluginSettingTab, Setting } from 'obsidian';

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
				this.convertToNotion();
			}
		});
	}

	onunload() {

	}

	// 현재 페이지 이미지 내보내기: 활성 문서에서 이미지를 추출하여 지정된 경로로 복사합니다
	convertToNotion() {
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
}
