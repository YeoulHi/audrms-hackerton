import { App, Editor, MarkdownView, Modal, Notice, Plugin, PluginSettingTab, Setting } from 'obsidian';

// Remember to rename these classes and interfaces!

interface NotionConverterSettings {
	outputFolder: string;
}

const DEFAULT_NOTION_SETTINGS: NotionConverterSettings = {
	outputFolder: 'attachments'
}

export default class NotionConverterPlugin extends Plugin {
	settings: NotionConverterSettings;

	async onload() {
		await this.loadSettings();

		// 설정 탭 추가
		this.addSettingTab(new NotionConverterSettingTab(this.app, this));
	}

	onunload() {

	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_NOTION_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}

class NotionConverterModal extends Modal {
	constructor(app: App) {
		super(app);
	}

	onOpen() {
		const {contentEl} = this;
		contentEl.setText('Notion 문법 변환기');
	}

	onClose() {
		const {contentEl} = this;
		contentEl.empty();
	}
}

class NotionConverterSettingTab extends PluginSettingTab {
	plugin: NotionConverterPlugin;

	constructor(app: App, plugin: NotionConverterPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const {containerEl} = this;

		containerEl.empty();

		new Setting(containerEl)
			.setName('출력 폴더')
			.setDesc('변환된 파일을 저장할 폴더 경로')
			.addText(text => text
				.setPlaceholder('attachments')
				.setValue(this.plugin.settings.outputFolder)
				.onChange(async (value) => {
					this.plugin.settings.outputFolder = value;
					await this.plugin.saveSettings();
				}));
	}
}
