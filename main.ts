import { App, Notice, Plugin, PluginSettingTab, Setting } from 'obsidian';

// 플러그인 설정 인터페이스: Notion 변환기 설정을 정의합니다
interface NotionConverterSettings {
	outputFolder: string;
}

// 기본 설정값: 플러그인의 기본 설정을 지정합니다
const DEFAULT_NOTION_SETTINGS: NotionConverterSettings = {
	outputFolder: 'attachments'
}

// 메인 플러그인 클래스: Obsidian 플러그인의 기본 클래스에서 상속받습니다
export default class NotionConverterPlugin extends Plugin {
	settings: NotionConverterSettings;

	async onload() {
		// 플러그인 설정 로드: 저장된 설정을 불러옵니다
		await this.loadSettings();

		// 설정 탭 추가: 사용자 설정을 위한 탭을 등록합니다
		this.addSettingTab(new NotionConverterSettingTab(this.app, this));

		// Notion 변환 명령어 추가: 커맨드 팔레트에서 실행할 수 있는 명령어를 등록합니다
		this.addCommand({
			id: 'convert-to-notion',
			name: 'Convert to Notion format',
			callback: () => {
				this.convertToNotion();
			}
		});
	}

	onunload() {

	}

	// Notion 변환 메서드: 현재 문서를 Notion 문법으로 변환합니다
	convertToNotion() {
		new Notice('Notion 변환 기능을 구현 중입니다...');
		// TODO: 2단계에서 이미지 추출 및 변환 로직 구현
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

		// 출력 폴더 설정: 변환된 파일을 저장할 폴더를 지정합니다
		new Setting(containerEl)
			.setName('출력 폴더')
			.setDesc('변환된 Notion 문서를 저장할 폴더 경로를 지정합니다')
			.addText(text => text
				.setPlaceholder('attachments')
				.setValue(this.plugin.settings.outputFolder)
				.onChange(async (value) => {
					this.plugin.settings.outputFolder = value;
					await this.plugin.saveSettings();
				}));
	}
}
