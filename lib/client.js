/**
 * dsh-oma-studio — browser half.
 *
 * One main panel (专家市场 in the left sidebar): the roster of custom agent roles with a card per
 * preset, a search field, and a form that edits the same record the
 * `oma_studio` agent tool writes. Nothing is duplicated between the two
 * faces: both call the Host service, which owns the document and the mounted
 * compositions.
 *
 * Profile presets appear here too, read-only, so the page answers "what can a
 * session select" instead of only "what did I build here".
 *
 * Plain React from the browser module table; own styles from the host's theme
 * tokens, so light/dark and user themes follow the app.
 */

window.__ModuleLoader__.load({
	id: 'dsh-oma-studio',
	factory(require) {
		const React = require('react');
		const h = React.createElement;
		const { useCallback, useEffect, useMemo, useRef, useState } = React;

		const NS = 'dsh-oma-studio';

		/** Main-panel key and sidebar row id of the 专家市场 page. */
		const PANEL_ID = 'oma-studio';

		/* ------------------------------------------------------------------ */
		/* Dictionaries                                                       */
		/* ------------------------------------------------------------------ */

		const DICT = {
			zh: {
				nav: '专家市场',
				title: '专家市场',
				subtitle: 'OMA Studio · 把「一个 agent 角色」写成记录，编译成 Cordis 组合并注册为 Agent Preset。',
				'search.placeholder': '按名称、id 或描述搜索',
				'action.new': '新建',
				'action.refresh': '刷新',
				'action.showSystem': '显示系统预设',
				'switch.label': '在 chat 中可选；关闭后仍在列表里',
				'badge.chat.on': 'chat 可选',
				'badge.chat.off': 'chat 已关闭',
				'action.edit': '编辑',
				'action.delete': '删除',
				'action.close': '关闭',
				'action.save': '保存',
				'action.saving': '保存中…',
				'action.cancel': '取消',
				'action.addDir': '添加目录',
				'badge.active': '已挂载',
				'badge.error': '异常',
				'badge.owned': 'OMA',
				'badge.profile': 'profile',
				'meta.tools': '工具',
				'meta.rows': '行',
				'editor.create': '新建 Agent',
				'editor.createSubtitle': '保存后立即挂载，不重启 profile。',
				'editor.edit': '编辑 Agent',
				'tab.identity': '角色定义',
				'tab.capabilities': '能力配置',
				'tab.guide': '用户引导',
				'tab.optional': '可选',
				'tab.guideHint': '这两段只用于卡片上的展示说明，不进入组合，都可以留空。',
				'block.tools': '工具',
				'block.skills': 'skill',
				'block.subagent': '委派',
				'block.guide': '展示说明',
				'multi.none': '未限制（模型不能点名）',
				'multi.add': '添加角色',
				'multi.default': '默认',
				'multi.taken': '默认',
				'multi.empty': '没有可选的 preset。',
				'multi.lockedHint': '默认角色始终在允许范围内。',
				'subagent.noneHint': '不挂载委派工具：这个角色不能把任务派给子 agent。',
				'subagent.sum.inherit': '不点名时继承父 agent',
				'subagent.sum.default': '不点名时派给 {name}',
				'subagent.sum.unnamed': '模型不能点名',
				'subagent.sum.named': '模型可点名 {n} 个角色',
				'subagent.sum.depth': '最多 {n} 层',
				'subagent.sum.depthHost': '深度按 Host 默认',
				'editor.unsaved': '有未保存的修改',
				'tip.help': '说明',
				'editor.edit': '编辑 agent 角色',
				'field.id': 'id',
				'field.name': '名称',
				'field.description': '描述',
				'field.persona': '人格前缀（persona.prefix）',
				'field.guideMode': '模式说明',
				'field.guideUsage': '如何使用',
				'field.tools': '工具',
				'field.skills': 'skill 来源',
				'field.subagent': '委派',
				'tools.web': '联网（web）',
				'tools.bash': '命令（bash）',
				'tools.jobs': '后台任务（jobs）',
				'tools.todo': '待办（todo）',
				'tools.askUser': '提问（askUser）',
				'tools.present': '演示（present）',
				'fs.none': '无文件系统',
				'fs.read-only': '只读',
				'fs.read-write': '读写',
				'skills.none': '不挂载 skill',
				'skills.default': '宿主默认 skill（全部）',
				'skills.isolated': '仅勾选的 skill',
				'skills.dirs': '自定义目录（绝对路径）',
				'skills.discover': '自动发现',
				'skills.refreshing': '发现中…',
				'skills.refresh': '重新发现',
				'skills.search': '搜索 skill 名称或描述',
				'skills.empty': '没有发现可用的 skill。',
				'skills.selected': '已选 {n} 个',
				'skills.total': '发现 {n} 个',
				'skills.groupHint': '该目录包含 {n} 个 skill，勾选即整目录挂载',
				'whenToUse': '适用：',
				'skills.other': '其它目录（手动维护）',
				'skills.otherHint': '不在自动发现结果里的目录，按整目录挂载。',
				'skills.hint': '勾选任意一项会自动切换到「仅勾选的 skill」。',
				'skills.base': '发现自 {cwd}',
				'skills.source.project-dsh': '项目 .dsh',
				'skills.source.project-agents': '项目 .agents',
				'skills.source.user-dsh': '用户目录',
				'skills.source.user-agents': '用户 .agents',
				'skills.source.bundled': '内置',
				'skills.source.custom': '自定义',
				'skills.source.unknown': '来源未知',
				'skills.noneHint': '该角色不加载任何 skill。',
				'skills.defaultHint': '挂载宿主可发现的全部 skill；项目级 skill 随工作区变化。',
				'skills.defaultCount': '当前可发现 {n} 个 skill：全局 {g}、项目 {p}',
				'skills.group.global': '全局 skill',
				'skills.group.project': '项目 skill',
				'skills.countLine': '已选 {n} · 全局 {g} / 项目 {p}',
				'skills.countLineTotal': '全局 {g} / 项目 {p}',
				'skills.filteredNone': '没有匹配当前搜索的 skill。',
				'error.skillsStale': 'Host 侧还没有 skill 接口（HTTP 404）：当前 DSH 进程仍是旧版本，重启 DSH 后再试。',
				'skills.switchPicked': '改为自选',
				'skills.selectAll': '全选',
				'skills.clear': '清空',
				'skills.pickedCount': '已选 {n}',
				'skills.remaining': '还有 {n} 个被搜索过滤',
				'action.duplicate': '复制角色',
				'action.clearSearch': '清除搜索',
				'action.discard': '放弃修改',
				'action.keepEditing': '继续编辑',
				'action.remove': '删除',
				'action.retry': '重试',
				'search.count': '{shown} / {total}',
				'search.total': '{n} 个角色',
				'confirm.discardTitle': '放弃未保存的修改？',
				'confirm.discardBody': '关闭后，刚才填写的内容会丢失。',
				'confirm.removeBody': '该组合会立即卸载，且无法撤销。',
				'meta.skills': 'skill',
				'skills.summary.all': '全部',
				'skills.summary.none': '无',
				'skills.summary.count': '{n} 个',
				'error.name': '请填写角色名称',
				'error.skills': '读取 skill 列表失败',
				'subagent.provider': '委派 provider',
				'subagent.none': '不委派',
				'subagent.spawn': 'spawn（独立 preset）',
				'subagent.pi': 'pi（本地 Pi agent）',
				'subagent.toolName': '工具名',
				'subagent.presets': '允许委派的角色（白名单）',
				'subagent.agentPreset': '默认委派角色',
				'subagent.inherit': '继承父 agent（不指定）',
				'subagent.systemPresets': 'DSH 系统预设',
				'subagent.customPresets': '自定义角色',
				'subagent.presetInactive': '已关闭，无法委派',
				'subagent.maxDepth': '最大递归深度',
				'subagent.piNote': 'pi provider 只支持 provider 与工具名：它不声明 agentPreset / agentOptions / depthLimit 能力。',
				'hint.id': '小写字母、数字与连字符，创建后不可修改',
				'hint.persona': '每轮对话都会前置这段人格描述；留空则不挂载 persona。',
				'hint.guide': '可选。填写后会以「模式说明 / 如何使用」两个标签显示在卡片上；留空则不显示。',
				'guide.mode': '模式说明',
				'guide.usage': '如何使用',
				'guide.empty': '这一栏还没有内容。',
				'hint.profile': '来自 profile 的 preset，请在 profile 的 patch 文件中修改。',
				'empty.title': '还没有自定义角色',
				'empty.body': '点「新建」创建第一个 agent 角色，或让 AI 调用 oma_studio 工具生成。',
				'empty.filtered': '没有匹配的角色。',
				'empty.filteredBody': '换个关键词，或清除搜索查看全部角色。',
				'error.load': '读取 preset 列表失败',
				'error.save': '保存失败',
				'error.id': 'id 必须是小写字母、数字与连字符，且以字母或数字开头',
				'error.dirs': '隔离模式至少需要一个绝对路径目录',
				'confirm.remove': '删除 preset「{name}」？该组合会立即卸载。',
				'diag.label': '诊断',
				'loading': '加载中…'
			},
			en: {
				nav: 'Expert Market',
				title: 'Expert Market',
				subtitle: 'OMA Studio · Describe one agent role as a record; it compiles into a Cordis composition and registers as an Agent Preset.',
				'search.placeholder': 'Search by name, id or description',
				'action.new': 'New',
				'action.refresh': 'Refresh',
				'action.showSystem': 'Show system presets',
				'switch.label': 'Selectable in chat; off keeps it in this list',
				'badge.chat.on': 'in chat',
				'badge.chat.off': 'off for chat',
				'action.edit': 'Edit',
				'action.delete': 'Delete',
				'action.close': 'Close',
				'action.save': 'Save',
				'action.saving': 'Saving…',
				'action.cancel': 'Cancel',
				'action.addDir': 'Add directory',
				'badge.active': 'mounted',
				'badge.error': 'error',
				'badge.owned': 'OMA',
				'badge.profile': 'profile',
				'meta.tools': 'tools',
				'meta.rows': 'rows',
				'editor.create': 'New Agent',
				'editor.createSubtitle': 'Mounted the moment you save; no profile restart.',
				'editor.edit': 'Edit Agent',
				'tab.identity': 'Identity',
				'tab.capabilities': 'Capabilities',
				'tab.guide': 'Guide',
				'tab.optional': 'optional',
				'tab.guideHint': 'These two texts only decorate the card. They are not part of the composition and may stay empty.',
				'block.tools': 'Tools',
				'block.skills': 'Skills',
				'block.subagent': 'Delegation',
				'block.guide': 'Card descriptions',
				'multi.none': 'Unrestricted (the model cannot name one)',
				'multi.add': 'Add role',
				'multi.default': 'default',
				'multi.taken': 'default',
				'multi.empty': 'No presets available.',
				'multi.lockedHint': 'The default role always stays in the allowlist.',
				'subagent.noneHint': 'No delegation tool is mounted: this role cannot hand work to a subagent.',
				'subagent.sum.inherit': 'unnamed calls inherit the parent',
				'subagent.sum.default': 'unnamed calls go to {name}',
				'subagent.sum.unnamed': 'the model cannot name a role',
				'subagent.sum.named': 'the model may name {n} roles',
				'subagent.sum.depth': 'at most {n} levels',
				'subagent.sum.depthHost': 'depth follows the Host default',
				'editor.unsaved': 'Unsaved changes',
				'tip.help': 'Help',
				'editor.edit': 'Edit agent role',
				'field.id': 'id',
				'field.name': 'Name',
				'field.description': 'Description',
				'field.persona': 'Persona prefix (persona.prefix)',
				'field.guideMode': 'Mode details',
				'field.guideUsage': 'How to use',
				'field.tools': 'Tools',
				'field.skills': 'Skill roots',
				'field.subagent': 'Delegation',
				'tools.web': 'Web fetch',
				'tools.bash': 'Shell (bash)',
				'tools.jobs': 'Background jobs',
				'tools.todo': 'Todo list',
				'tools.askUser': 'Ask user',
				'tools.present': 'Present',
				'fs.none': 'No filesystem',
				'fs.read-only': 'Read only',
				'fs.read-write': 'Read/write',
				'skills.none': 'No skills',
				'skills.default': 'All host skills',
				'skills.isolated': 'Only the ones I pick',
				'skills.dirs': 'Custom directories (absolute)',
				'skills.discover': 'Auto-discover',
				'skills.refreshing': 'Discovering…',
				'skills.refresh': 'Rediscover',
				'skills.search': 'Search skill name or description',
				'skills.empty': 'No skills were found.',
				'skills.selected': '{n} picked',
				'skills.total': '{n} found',
				'skills.groupHint': 'This directory holds {n} skills; picking it mounts all of them',
				'whenToUse': 'Use when: ',
				'skills.other': 'Other directories (manual)',
				'skills.otherHint': 'Directories outside discovery; each mounts whole.',
				'skills.hint': 'Picking any skill switches to “Only the ones I pick”.',
				'skills.base': 'Found under {cwd}',
				'skills.source.project-dsh': 'project .dsh',
				'skills.source.project-agents': 'project .agents',
				'skills.source.user-dsh': 'user skills',
				'skills.source.user-agents': 'user .agents',
				'skills.source.bundled': 'bundled',
				'skills.source.custom': 'custom',
				'skills.source.unknown': 'unknown',
				'skills.noneHint': 'This role loads no skills.',
				'skills.defaultHint': 'Mounts every skill the host can find; project skills follow the workspace.',
				'skills.defaultCount': '{n} skills discoverable: {g} global, {p} project',
				'skills.group.global': 'Global skills',
				'skills.group.project': 'Project skills',
				'skills.countLine': '{n} picked · {g} global / {p} project',
				'skills.countLineTotal': '{g} global / {p} project',
				'skills.filteredNone': 'No skill matches this search.',
				'error.skillsStale': 'The Host has no skill endpoint yet (HTTP 404): this DSH process still runs the old code. Restart DSH and retry.',
				'skills.switchPicked': 'Pick them myself',
				'skills.selectAll': 'Select all',
				'skills.clear': 'Clear',
				'skills.pickedCount': '{n} picked',
				'skills.remaining': '{n} more hidden by the search',
				'action.duplicate': 'Duplicate role',
				'action.clearSearch': 'Clear search',
				'action.discard': 'Discard',
				'action.keepEditing': 'Keep editing',
				'action.remove': 'Delete',
				'action.retry': 'Retry',
				'search.count': '{shown} / {total}',
				'search.total': '{n} roles',
				'confirm.discardTitle': 'Discard unsaved changes?',
				'confirm.discardBody': 'Closing now loses what you typed.',
				'confirm.removeBody': 'Its composition unmounts immediately and cannot be restored.',
				'meta.skills': 'skills',
				'skills.summary.all': 'all',
				'skills.summary.none': 'none',
				'skills.summary.count': '{n}',
				'error.name': 'Give the role a name',
				'error.skills': 'Could not read the skill list',
				'subagent.provider': 'Delegation provider',
				'subagent.none': 'No delegation',
				'subagent.spawn': 'spawn (independent preset)',
				'subagent.pi': 'pi (local Pi agent)',
				'subagent.toolName': 'Tool name',
				'subagent.presets': 'Roles the model may delegate to (allowlist)',
				'subagent.agentPreset': 'Default delegation role',
				'subagent.inherit': 'Inherit the parent agent (none)',
				'subagent.systemPresets': 'DSH system presets',
				'subagent.customPresets': 'Custom roles',
				'subagent.presetInactive': 'off — cannot be delegated to',
				'subagent.maxDepth': 'Max depth',
				'subagent.piNote': 'The pi provider supports provider and tool name only: it declares neither agentPreset, agentOptions nor depthLimit.',
				'hint.id': 'Lowercase letters, digits and hyphens; immutable after creation',
				'hint.persona': 'Prepended to every turn; leave empty to mount no persona.',
				'hint.guide': 'Optional. When filled in, shown as “Mode details / How to use” tabs on the card; leave empty to hide them.',
				'guide.mode': 'Mode details',
				'guide.usage': 'How to use',
				'guide.empty': 'Nothing here yet.',
				'hint.profile': 'A profile preset; edit it in the profile patch file.',
				'empty.title': 'No custom roles yet',
				'empty.body': 'Create your first agent role, or ask the model to call the oma_studio tool.',
				'empty.filtered': 'No role matches this filter.',
				'empty.filteredBody': 'Try another keyword, or clear the search to see every role.',
				'error.load': 'Could not read the preset list',
				'error.save': 'Save failed',
				'error.id': 'id must be lowercase letters, digits and hyphens, starting with a letter or digit',
				'error.dirs': 'Isolated mode needs at least one absolute directory',
				'confirm.remove': 'Delete preset "{name}"? Its composition unmounts immediately.',
				'diag.label': 'Diagnostic',
				'loading': 'Loading…'
			}
		};

		/* ------------------------------------------------------------------ */
		/* Styles                                                             */
		/* ------------------------------------------------------------------ */

		const CSS = `
.oma-section{display:flex;flex-direction:column;gap:14px;color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.55}
.oma-head{display:flex;flex-direction:column;gap:2px}
.oma-title{margin:0;font-size:16px;font-weight:650;letter-spacing:-.01em}
.oma-subtitle{margin:0;font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.oma-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.oma-search{flex:1;min-width:180px;height:30px;padding:0 10px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;outline:none}
.oma-search:focus-visible{border-color:var(--dsw-alias-border-l4)}
.oma-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:30px;padding:0 11px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;cursor:pointer;white-space:nowrap;transition:background .12s,border-color .12s,color .12s}
.oma-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);border-color:var(--dsw-alias-border-l3)}
.oma-btn:focus-visible{outline:2px solid var(--dsw-alias-border-l4);outline-offset:1px}
.oma-btn:disabled{opacity:.45;cursor:not-allowed}
.oma-btn-primary{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base);font-weight:600}
.oma-btn-primary:hover:not(:disabled){background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);opacity:.92}
.oma-btn-sm{height:26px;padding:0 9px;font-size:12px}
.oma-btn-danger{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary)}
.oma-switch{position:relative;flex:0 0 auto;margin-left:auto;width:34px;height:20px;padding:0;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);cursor:pointer;transition:background .15s,border-color .15s}
.oma-switch:hover{border-color:var(--dsw-alias-border-l3)}
.oma-switch:focus-visible{outline:2px solid var(--dsw-alias-border-l4);outline-offset:2px}
.oma-switch-knob{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:var(--dsw-alias-label-secondary);transition:transform .15s,background .15s}
.oma-switch-on{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}
.oma-switch-on .oma-switch-knob{transform:translateX(14px);background:var(--dsw-alias-bg-base)}
.oma-list{display:flex;flex-direction:column;gap:8px}
.oma-guide-triggers{display:flex;gap:6px;margin-top:2px}
.oma-guide-btn{height:24px;padding:0 10px;border-radius:7px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer;transition:background .12s,border-color .12s,color .12s}
.oma-guide-btn:hover{background:var(--dsw-alias-interactive-bg-hover);border-color:var(--dsw-alias-border-l3);color:var(--dsw-alias-label-primary)}
.oma-guide-btn:focus-visible{outline:2px solid var(--dsw-alias-border-l4);outline-offset:1px}
.oma-guide-tab{height:26px;padding:0 10px;border-radius:7px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer;transition:background .12s,border-color .12s,color .12s}
.oma-guide-tab:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.oma-guide-tab:focus-visible{outline:2px solid var(--dsw-alias-border-l4);outline-offset:1px}
.oma-guide-tab-on{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l3);color:var(--dsw-alias-label-primary);font-weight:600}

.oma-modal-tabs{display:flex;gap:6px}
.oma-md-body{display:flex;flex-direction:column;gap:10px}
.oma-md-body h2,.oma-md-body h3,.oma-md-body h4{margin:6px 0 0;font-size:13.5px;font-weight:600;line-height:1.4}
.oma-md-body h2{font-size:14px}
.oma-md-body p{margin:0}
.oma-md-body ul,.oma-md-body ol{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px}
.oma-md-body blockquote{margin:0;padding:2px 0 2px 12px;border-left:2px solid var(--dsw-alias-border-l3);color:var(--dsw-alias-label-secondary)}
.oma-md-body code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l2);border-radius:5px;padding:1px 5px}
.oma-md-body pre{margin:0;padding:10px 12px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l2);border-radius:8px;overflow-x:auto}
.oma-md-body pre code{background:none;border:0;padding:0;font-size:12px;white-space:pre}
.oma-md-body a{color:var(--dsw-alias-brand-primary);text-decoration:underline;text-underline-offset:2px}
.oma-md-body strong{font-weight:600}
.oma-card{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);padding:11px 13px;display:flex;flex-direction:column;gap:6px}
.oma-card-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.oma-card-name{font-size:13.5px;font-weight:600;margin:0}
.oma-card-id{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:var(--dsw-alias-label-tertiary)}
.oma-card-meta{font-size:11px;color:var(--dsw-alias-label-tertiary);display:flex;gap:10px;flex-wrap:wrap}
.oma-card-meta > span + span::before{content:'·';margin-right:10px;opacity:.45}
.oma-card-desc{font-size:12.5px;color:var(--dsw-alias-label-secondary);margin:0;white-space:pre-wrap}
.oma-card-tools{display:flex;align-items:center;gap:6px;margin-left:auto;flex:0 0 auto}
.oma-iconbtn{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;padding:0;border-radius:7px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;transition:background .12s,border-color .12s,color .12s}
.oma-iconbtn:hover{background:var(--dsw-alias-interactive-bg-hover);border-color:var(--dsw-alias-border-l3);color:var(--dsw-alias-label-primary)}
.oma-iconbtn:focus-visible{outline:2px solid var(--dsw-alias-border-l4);outline-offset:1px}
.oma-iconbtn-danger{color:var(--dsw-alias-state-error-primary)}
.oma-iconbtn-danger:hover{background:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-bg-base)}
.oma-badge{display:inline-flex;align-items:center;height:19px;padding:0 7px;border-radius:999px;font-size:10.5px;letter-spacing:.02em;border:1px solid transparent;white-space:nowrap}
.oma-badge-ok{color:var(--dsw-alias-state-success-primary);border-color:var(--dsw-alias-state-success-primary)}
.oma-badge-error{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary)}
.oma-badge-muted{color:var(--dsw-alias-label-tertiary);border-color:var(--dsw-alias-border-l2)}
.oma-diag{border-left:2px solid var(--dsw-alias-state-error-primary);padding-left:8px;font-size:11.5px;color:var(--dsw-alias-state-error-primary);white-space:pre-wrap;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
.oma-form{border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-layer-2);padding:13px;display:flex;flex-direction:column;gap:12px}
.oma-grid{display:grid;grid-template-columns:1fr 1fr;gap:11px}
.oma-field{display:flex;flex-direction:column;gap:4px;min-width:0}
.oma-form{--oma-control-h:34px}
.oma-input,.oma-select{height:var(--oma-control-h);box-sizing:border-box;padding-top:0;padding-bottom:0}
.oma-multi{min-height:var(--oma-control-h);box-sizing:border-box;padding:0 6px}
.oma-field-head{display:flex;align-items:center;gap:5px;min-width:0}
.oma-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.oma-tip{position:relative;display:inline-flex;flex:none}
.oma-tip-btn{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;padding:0;border-radius:50%;border:1px solid var(--dsw-alias-border-l3);background:transparent;color:var(--dsw-alias-label-tertiary);font:inherit;font-size:9.5px;line-height:1;cursor:help}
.oma-tip-btn:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l4)}
.oma-tip-btn:focus-visible{outline:2px solid var(--dsw-alias-border-l4);outline-offset:1px}
.oma-tip-bubble{z-index:1200;padding:9px 11px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 12px 32px rgba(0,0,0,.3);font-size:11.5px;line-height:1.5;color:var(--dsw-alias-label-secondary)}
.oma-tip-line{margin:0;display:flex;gap:6px}
.oma-tip-line + .oma-tip-line{margin-top:5px}
.oma-tip-line::before{content:'·';color:var(--dsw-alias-label-tertiary);flex:none}
.oma-field-span{grid-column:1 / -1}
.oma-label{font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.oma-input,.oma-textarea,.oma-select{width:100%;box-sizing:border-box;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;padding:6px 9px;outline:none}
.oma-input:disabled,.oma-textarea:disabled{color:var(--dsw-alias-label-tertiary);background:var(--dsw-alias-bg-base)}
.oma-input:focus-visible,.oma-textarea:focus-visible,.oma-select:focus-visible{border-color:var(--dsw-alias-border-l4)}
.oma-textarea{min-height:78px;resize:vertical;line-height:1.5}
.oma-checks{display:flex;flex-wrap:wrap;gap:6px 14px}
.oma-check{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;cursor:pointer}
.oma-check input{accent-color:var(--dsw-alias-brand-primary);margin:0}
.oma-radios{display:flex;flex-wrap:wrap;gap:6px 14px}
.oma-radio{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;cursor:pointer}
.oma-radio input{accent-color:var(--dsw-alias-brand-primary);margin:0}
.oma-dirs{display:flex;flex-direction:column;gap:6px}
.oma-dir-row{display:flex;gap:6px;align-items:center}
.oma-hint{font-size:11px;color:var(--dsw-alias-label-tertiary)}
.oma-error{font-size:12px;color:var(--dsw-alias-state-error-primary);white-space:pre-wrap}
.oma-empty{border:1px dashed var(--dsw-alias-border-l2);border-radius:10px;padding:22px 16px;text-align:center;color:var(--dsw-alias-label-secondary)}
.oma-empty-title{margin:0 0 3px;font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}
.oma-empty-body{margin:0;font-size:12px}
.oma-page{display:flex;flex-direction:column;align-items:center;height:100%;box-sizing:border-box;padding:0 clamp(20px,4vw,44px);color:var(--dsw-alias-label-primary)}
.oma-page-body{display:flex;flex-direction:column;width:100%;max-width:960px;flex:1;min-height:0;overflow-y:auto;padding:28px 0 48px;scrollbar-gutter:stable}
.oma-skill-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:7px}
.oma-skill-count{font-size:11px;color:var(--dsw-alias-label-tertiary);white-space:nowrap}
.oma-skill-list{display:flex;flex-direction:column;gap:4px;max-height:320px;overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-1);padding:5px;margin-top:6px}
.oma-skill-group{display:flex;flex-direction:column}
.oma-skill-group + .oma-skill-group{margin-top:6px;padding-top:4px;border-top:1px solid var(--dsw-alias-border-l1)}
.oma-skill-grouphead{display:flex;align-items:center;gap:8px;padding:6px 8px 4px;position:sticky;top:0;z-index:1;background:var(--dsw-alias-bg-layer-1)}
.oma-skill-grouptitle{font-size:11px;font-weight:650;letter-spacing:.03em;color:var(--dsw-alias-label-secondary)}
.oma-skill-groupcount{font-size:10.5px;color:var(--dsw-alias-label-tertiary);border:1px solid var(--dsw-alias-border-l2);border-radius:999px;padding:0 6px}
.oma-skill-groupdirs{margin-left:auto;font-size:10.5px;color:var(--dsw-alias-label-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:62%}
.oma-skill-error{display:flex;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-top:8px;padding:8px 10px;border:1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent);border-radius:8px;background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent);color:var(--dsw-alias-state-error-primary);font-size:11.5px;line-height:1.5}
.oma-skill-error .oma-linkbtn{color:inherit}
.oma-skill{display:flex;align-items:flex-start;gap:8px;padding:7px 8px;border-radius:7px;cursor:pointer;border:1px solid transparent;transition:background .12s,border-color .12s}
.oma-skill:hover{background:var(--dsw-alias-interactive-bg-hover)}
.oma-skill:focus-within{border-color:var(--dsw-alias-border-l3)}
.oma-skill-on{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l2)}
.oma-skill input{accent-color:var(--dsw-alias-brand-primary);margin:2px 0 0;flex:0 0 auto}
.oma-skill-body{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.oma-skill-head{display:flex;align-items:center;gap:8px;min-width:0}
.oma-skill-name{font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:0 1 auto;min-width:0}
.oma-skill-when{flex:0 1 auto;max-width:38%;font-size:10.5px;color:var(--dsw-alias-label-tertiary);background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:999px;padding:0 6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.oma-skill-src{margin-left:auto;flex:0 0 auto;font-size:10.5px;color:var(--dsw-alias-label-tertiary);border:1px solid var(--dsw-alias-border-l2);border-radius:999px;padding:0 6px;white-space:nowrap}
.oma-skill-desc{margin:0;font-size:11.5px;color:var(--dsw-alias-label-secondary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.oma-skill-dir{font-size:10.5px;color:var(--dsw-alias-label-tertiary);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.oma-skill-empty{padding:14px 8px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:12px}
.oma-seg{display:inline-flex;gap:2px;padding:2px;border:1px solid var(--dsw-alias-border-l2);border-radius:9px;background:var(--dsw-alias-bg-layer-2);width:fit-content}
.oma-seg-btn{height:26px;padding:0 12px;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer;transition:background .12s,color .12s}
.oma-seg-btn:hover{color:var(--dsw-alias-label-primary)}
.oma-seg-btn:focus-visible{outline:2px solid var(--dsw-alias-border-l4);outline-offset:1px}
.oma-seg-btn-on{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.14)}
.oma-seg-btn-on:hover{color:var(--dsw-alias-label-primary)}
.oma-mode-note{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;padding:8px 10px;border-radius:8px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.5}
.oma-mode-note strong{color:var(--dsw-alias-label-primary);font-weight:600}
.oma-linkbtn{border:0;background:none;padding:0;margin-left:auto;color:var(--dsw-alias-brand-primary);font:inherit;font-size:11.5px;cursor:pointer;text-decoration:underline;text-underline-offset:2px;white-space:nowrap}
.oma-linkbtn:focus-visible{outline:2px solid var(--dsw-alias-border-l4);outline-offset:2px;border-radius:4px}
.oma-search-wrap{position:relative;flex:1;display:flex;min-width:160px}
.oma-search-wrap .oma-search{padding-right:28px}
.oma-search-clear{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}
.oma-search-clear:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.oma-search-clear:focus-visible{outline:2px solid var(--dsw-alias-border-l4);outline-offset:1px}
.oma-dialog-scrim{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.46);animation:oma-fade .14s ease-out}
.oma-dialog{width:min(880px,100%);max-height:min(86vh,880px);display:flex;flex-direction:column;overflow:hidden;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.34);animation:oma-pop .16s ease-out}
.oma-dialog-head{display:flex;align-items:flex-start;gap:12px;padding:18px 20px 14px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.oma-dialog-heading{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px}
.oma-dialog-title{margin:0;font-size:15px;font-weight:650;letter-spacing:-.01em;color:var(--dsw-alias-label-primary)}
.oma-dialog-sub{margin:0;font-size:11.5px;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.oma-dialog-close{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;flex:0 0 auto;padding:0;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.oma-dialog-close:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.oma-dialog-close:focus-visible{outline:2px solid var(--dsw-alias-border-l4);outline-offset:1px}
.oma-dialog-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:16px 20px;color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.55}
.oma-dialog-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:12px 20px;border-top:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.oma-dialog-status{display:inline-flex;align-items:center;gap:6px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
.oma-dialog .oma-form{border:0;background:transparent;padding:0;border-radius:0;gap:14px}
@keyframes oma-fade{from{opacity:0}to{opacity:1}}
@keyframes oma-pop{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.oma-dialog-scrim,.oma-dialog{animation:none}}
@media (max-width:640px){.oma-dialog-scrim{padding:12px}.oma-dialog{max-height:92vh;border-radius:14px}.oma-dialog-head,.oma-dialog-body,.oma-dialog-foot{padding-left:16px;padding-right:16px}.oma-dialog .oma-grid{grid-template-columns:1fr}}
.oma-dialog-tabs{flex:none;display:flex;gap:2px;padding:0 20px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);overflow-x:auto;scrollbar-width:none}
.oma-dialog-tabs::-webkit-scrollbar{display:none}
.oma-tab{position:relative;display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 10px;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12.5px;cursor:pointer;white-space:nowrap}
.oma-tab:hover{color:var(--dsw-alias-label-primary)}
.oma-tab:focus-visible{outline:2px solid var(--dsw-alias-border-l4);outline-offset:-2px;border-radius:6px}
.oma-tab-on{color:var(--dsw-alias-label-primary);font-weight:600}
.oma-tab-on::after{content:'';position:absolute;left:8px;right:8px;bottom:-1px;height:2px;border-radius:2px;background:var(--dsw-alias-brand-primary)}
.oma-tab-badge{font-size:9.5px;color:var(--dsw-alias-label-tertiary);border:1px solid var(--dsw-alias-border-l2);border-radius:999px;padding:0 5px;line-height:1.5}
.oma-tab-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-error-primary)}
.oma-tab-panel{display:flex;flex-direction:column;gap:14px}
.oma-tab-panel[hidden]{display:none}
.oma-block{display:flex;flex-direction:column;gap:10px}
.oma-block + .oma-block{padding-top:14px;border-top:1px solid var(--dsw-alias-border-l1)}
.oma-block-title{margin:0;font-size:12px;font-weight:650;color:var(--dsw-alias-label-primary);letter-spacing:.01em}
.oma-grid-3{display:grid;grid-template-columns:1.05fr 1.4fr .62fr;gap:11px}
.oma-multi{position:relative;display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-height:32px;padding:4px 6px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.oma-multi[data-disabled=true]{opacity:.55}
.oma-multi-empty{font-size:11.5px;color:var(--dsw-alias-label-tertiary);padding-left:2px}
.oma-chip{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 6px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l2);font-size:11.5px;color:var(--dsw-alias-label-primary);max-width:100%}
.oma-chip-default{border-color:var(--dsw-alias-brand-primary)}
.oma-chip-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.oma-chip-badge{font-size:9.5px;color:var(--dsw-alias-label-tertiary)}
.oma-chip-x{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}
.oma-chip-x:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.oma-chip-x:focus-visible{outline:2px solid var(--dsw-alias-border-l4);outline-offset:1px}
.oma-multi-add{height:22px;padding:0 8px;border:1px dashed var(--dsw-alias-border-l3);border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11.5px;cursor:pointer}
.oma-multi-add:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l4)}
.oma-multi-add:focus-visible{outline:2px solid var(--dsw-alias-border-l4);outline-offset:1px}
.oma-menu{max-height:240px;overflow-y:auto;padding:4px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,.3);overscroll-behavior:contain}
.oma-menu-group{padding:5px 8px 2px;font-size:10px;letter-spacing:.04em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary)}
.oma-menu-row{display:flex;align-items:center;gap:8px;width:100%;padding:6px 8px;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;text-align:left;cursor:pointer}
.oma-menu-row:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}
.oma-menu-row:disabled{opacity:.45;cursor:not-allowed}
.oma-menu-row-on{background:var(--dsw-alias-bg-layer-2)}
.oma-menu-row:focus-visible{outline:2px solid var(--dsw-alias-border-l4);outline-offset:-2px}
.oma-menu-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.oma-menu-id{margin-left:auto;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;color:var(--dsw-alias-label-tertiary)}
.oma-menu-badge{font-size:9.5px;color:var(--dsw-alias-label-tertiary);border:1px solid var(--dsw-alias-border-l2);border-radius:999px;padding:0 5px;line-height:1.5}
@media (max-width:760px){.oma-grid-3{grid-template-columns:1fr}}
.oma-confirm-body{margin:0;font-size:12.5px;color:var(--dsw-alias-label-secondary);line-height:1.6}
.oma-btn-danger-solid{background:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-bg-base);font-weight:600}
.oma-btn-danger-solid:hover:not(:disabled){background:var(--dsw-alias-state-error-primary);opacity:.92}
.oma-empty-cta{display:flex;justify-content:center;margin-top:12px}
.oma-check input,.oma-radio input,.oma-skill input{appearance:none;-webkit-appearance:none;width:14px;height:14px;flex:0 0 auto;border-radius:4px;border:1px solid var(--dsw-alias-border-l3);background:var(--dsw-alias-bg-layer-1);display:inline-block;position:relative;cursor:pointer;transition:background .12s,border-color .12s}
.oma-check input:hover,.oma-radio input:hover,.oma-skill input:hover{border-color:var(--dsw-alias-border-l4)}
.oma-check input:checked,.oma-skill input:checked{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}
.oma-check input:checked::after,.oma-skill input:checked::after{content:"";position:absolute;left:3px;top:0.5px;width:5px;height:8px;border:solid var(--dsw-alias-bg-base);border-width:0 2px 2px 0;transform:rotate(45deg)}
.oma-radio input{border-radius:50%}
.oma-radio input:checked{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-1)}
.oma-radio input:checked::after{content:"";position:absolute;inset:3px;border-radius:50%;background:var(--dsw-alias-brand-primary)}
.oma-check input:focus-visible,.oma-radio input:focus-visible,.oma-skill input:focus-visible{outline:2px solid var(--dsw-alias-border-l4);outline-offset:2px}
@keyframes oma-spin{to{transform:rotate(360deg)}}
.oma-spin{width:14px;height:14px;flex:0 0 auto;border-radius:50%;border:2px solid var(--dsw-alias-border-l3);border-top-color:var(--dsw-alias-brand-primary);animation:oma-spin .8s linear infinite}
.oma-loading{display:flex;align-items:center;justify-content:center;gap:8px;padding:26px 12px;color:var(--dsw-alias-label-secondary);font-size:12px}
.oma-skill-loading{display:flex;align-items:center;justify-content:center;gap:8px;padding:18px;margin-top:6px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:12px}
.oma-field-error{font-size:11px;color:var(--dsw-alias-state-error-primary)}
`;

		/** Install the stylesheet once; returns the element to remove on unload. */
		function ensureCss() {
			if (typeof document === 'undefined') return undefined;
			const existing = document.querySelector(`style[data-plugin-css="${NS}"]`);
			if (existing !== null) return undefined;
			const style = document.createElement('style');
			style.dataset.pluginCss = NS;
			style.textContent = CSS;
			document.head.appendChild(style);
			return style;
		}

		/* ------------------------------------------------------------------ */
		/* Host API                                                           */
		/* ------------------------------------------------------------------ */

		async function post(path, body) {
			const response = await fetch(`api/oma-studio/${path}`, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify(body ?? {})
			});
			if (response.ok !== true) throw new Error(`HTTP ${String(response.status)}`);
			const data = await response.json();
			if (data === null || typeof data !== 'object' || data.ok !== true) {
				const error = new Error(data?.error?.message ?? 'oma studio request failed');
				if (typeof data?.error?.code === 'string') error.code = data.error.code;
				throw error;
			}
			return data.value;
		}

		/* ------------------------------------------------------------------ */
		/* Draft model                                                        */
		/* ------------------------------------------------------------------ */

		const FS_CHOICES = ['read-only', 'read-write', 'none'];
		const PRESET_ID = /^[a-z0-9][a-z0-9-]*$/;

		/** A blank draft, used by "New". */
		function emptyDraft() {
			return {
				id: '',
				name: '',
				description: '',
				personaPrefix: '',
				guideMode: '',
				guideUsage: '',
				tools: { web: false, fs: 'read-only', bash: false, jobs: false, todo: true, askUser: true, present: true },
				skills: { mode: 'none', dirs: [] },
				subagent: { provider: 'none', toolName: 'subagent', agentPreset: '', allowedAgentPresets: '', maxDepth: '' }
			};
		}

		/** Turn a stored record into the flat form state. */
		function draftOf(record) {
			const base = emptyDraft();
			if (record === null || typeof record !== 'object') return base;
			return {
				id: record.id ?? '',
				name: record.name ?? '',
				description: record.description ?? '',
				personaPrefix: record.persona?.prefix ?? '',
				guideMode: record.guideMode ?? '',
				guideUsage: record.guideUsage ?? '',
				tools: { ...base.tools, ...(record.tools ?? {}) },
				skills: { mode: record.skills?.mode ?? 'none', dirs: [...(record.skills?.dirs ?? [])] },
				subagent: {
					provider: record.subagent?.provider ?? 'none',
					toolName: record.subagent?.toolName ?? 'subagent',
					agentPreset: record.subagent?.agentPreset ?? '',
					allowedAgentPresets: (record.subagent?.allowedAgentPresets ?? []).join(', '),
					maxDepth: record.subagent?.maxDepth === null || record.subagent?.maxDepth === undefined ? '' : String(record.subagent.maxDepth)
				}
			};
		}

		/** Turn the form state back into a record the Host service validates. */
		function recordOf(draft) {
			const record = {
				id: draft.id.trim(),
				name: draft.name.trim(),
				description: draft.description.trim(),
				persona: { prefix: draft.personaPrefix },
				guideMode: draft.guideMode,
				guideUsage: draft.guideUsage,
				tools: { ...draft.tools },
				skills: { mode: draft.skills.mode, dirs: draft.skills.dirs.map((dir) => dir.trim()).filter((dir) => dir !== '') },
				subagent: {
					provider: draft.subagent.provider === 'none' ? null : draft.subagent.provider,
					toolName: draft.subagent.toolName.trim() === '' ? 'subagent' : draft.subagent.toolName.trim(),
					agentPreset: draft.subagent.agentPreset.trim() === '' ? undefined : draft.subagent.agentPreset.trim(),
					allowedAgentPresets: draft.subagent.allowedAgentPresets.split(',').map((entry) => entry.trim()).filter((entry) => entry !== ''),
					maxDepth: draft.subagent.maxDepth === '' ? null : Number(draft.subagent.maxDepth)
				}
			};
			return record;
		}


		/* ------------------------------------------------------------------ */
		/* Small pieces                                                       */
		/* ------------------------------------------------------------------ */

		function Badge({ tone, children }) {
			return h('span', { className: `oma-badge oma-badge-${tone}` }, children);
		}
		function Check({ label, checked, onChange, disabled }) {
			return h('label', { className: 'oma-check' },
				h('input', { type: 'checkbox', checked: checked === true, disabled: disabled === true, onChange: (event) => onChange(event.target.checked) }),
				h('span', null, label));
		}

		function Radio({ name, label, checked, onChange }) {
			return h('label', { className: 'oma-radio' },
				h('input', { type: 'radio', name, checked: checked === true, onChange: () => onChange() }),
				h('span', null, label));
		}

		/**
		 * Inline help: a ? button that opens a fixed-position bubble, so an
		 * explanation is on demand instead of occupying permanent space. The
		 * button's title repeats the text for pointer users.
		 */
		function HelpTip({ lines, label }) {
			const [open, setOpen] = useState(false);
			const [anchor, setAnchor] = useState(null);
			const buttonRef = useRef(null);
			const bubbleRef = useRef(null);
			useEffect(() => {
				if (open !== true) return undefined;
				const measure = () => {
					const el = buttonRef.current;
					if (el === null) return;
					const rect = el.getBoundingClientRect();
					const width = 300;
					const left = Math.max(12, Math.min(rect.right - width, window.innerWidth - width - 12));
					setAnchor({ left, top: rect.bottom + 6, width });
				};
				measure();
				const onDown = (event) => {
					if (bubbleRef.current !== null && bubbleRef.current.contains(event.target)) return;
					if (buttonRef.current !== null && buttonRef.current.contains(event.target)) return;
					setOpen(false);
				};
				const onKey = (event) => {
					if (event.key !== 'Escape') return;
					event.stopPropagation();
					setOpen(false);
					if (buttonRef.current !== null) buttonRef.current.focus();
				};
				window.addEventListener('resize', measure);
				document.addEventListener('scroll', measure, true);
				document.addEventListener('mousedown', onDown);
				document.addEventListener('keydown', onKey, true);
				return () => {
					window.removeEventListener('resize', measure);
					document.removeEventListener('scroll', measure, true);
					document.removeEventListener('mousedown', onDown);
					document.removeEventListener('keydown', onKey, true);
				};
			}, [open]);
			return h('span', { className: 'oma-tip' },
				h('button', {
					type: 'button',
					ref: buttonRef,
					className: 'oma-tip-btn',
					'aria-label': label,
					'aria-expanded': open === true ? 'true' : 'false',
					title: lines.join('\n'),
					onClick: () => setOpen(open !== true)
				}, '?'),
				open === true && anchor !== null ? h('div', {
					className: 'oma-tip-bubble',
					ref: bubbleRef,
					role: 'note',
					style: { position: 'fixed', left: anchor.left + 'px', top: anchor.top + 'px', width: anchor.width + 'px' }
				}, lines.map((line, index) => h('p', { key: String(index), className: 'oma-tip-line' }, line))) : null);
		}

		function Field({ label, hint, tip, className, children }) {
			return h('div', { className: className === undefined ? 'oma-field' : `oma-field ${className}` },
				h('span', { className: 'oma-field-head' },
					h('span', { className: 'oma-label', title: label }, label),
					tip === undefined ? null : h(HelpTip, { lines: tip.lines, label: tip.label })),
				children,
				hint === undefined ? null : h('span', { className: 'oma-hint' }, hint));
		}


		/* ------------------------------------------------------------------ */
		/* Card                                                               */
		/* ------------------------------------------------------------------ */

		function Toggle({ on, onChange, label }) {
			return h('button', {
				type: 'button',
				role: 'switch',
				'aria-checked': on === true ? 'true' : 'false',
				'aria-label': label,
				title: label,
				className: on === true ? 'oma-switch oma-switch-on' : 'oma-switch',
				onClick: () => onChange(!(on === true))
			}, h('span', { className: 'oma-switch-knob' }));
		}

			/** A record's skill source, in one word, for the card meta line. */
			function skillsSummary(record, t) {
				const skills = record?.skills;
				if (skills === null || typeof skills !== 'object') return t('skills.summary.none');
				if (skills.mode === 'default') return t('skills.summary.all');
				if (skills.mode === 'isolated') return t('skills.summary.count', { n: Array.isArray(skills.dirs) ? skills.dirs.length : 0 });
				return t('skills.summary.none');
			}

			function Card({ entry, t, onEdit, onRemove, onDuplicate, onToggleChat }) {
				const owned = entry.source === 'oma-studio';
				const editable = owned && entry.record !== null;
				const chatOn = entry.chat !== false;
				const [guideOpen, setGuideOpen] = useState(null);
				const guideMode = typeof entry.guideMode === 'string' ? entry.guideMode : '';
				const guideUsage = typeof entry.guideUsage === 'string' ? entry.guideUsage : '';
				const hasGuide = guideMode.trim() !== '' || guideUsage.trim() !== '';
				return h('div', { className: 'oma-card' },
					h('div', { className: 'oma-card-head' },
						h('h3', { className: 'oma-card-name' }, entry.name),
						h('span', { className: 'oma-card-id' }, entry.id),
						chatOn === true
							? h(Badge, { tone: 'ok' }, t('badge.chat.on'))
							: h(Badge, { tone: 'muted' }, t('badge.chat.off')),
						entry.active === true ? h(Badge, { tone: 'ok' }, t('badge.active')) : h(Badge, { tone: 'error' }, t('badge.error')),
						h(Badge, { tone: 'muted' }, owned ? t('badge.owned') : t('badge.profile')),
						h('span', { className: 'oma-card-tools' },
							owned === true ? h(Toggle, { on: chatOn, onChange: () => onToggleChat(entry), label: t('switch.label') }) : null,
							editable === true ? h('button', {
								type: 'button',
								className: 'oma-iconbtn',
								title: t('action.duplicate'),
								'aria-label': t('action.duplicate'),
								onClick: () => onDuplicate(entry)
							}, IconCopy()) : null,
							editable === true ? h('button', {
								type: 'button',
								className: 'oma-iconbtn',
								title: t('action.edit'),
								'aria-label': t('action.edit'),
								onClick: () => onEdit(entry)
							}, IconPen()) : null,
							editable === true ? h('button', {
								type: 'button',
								className: 'oma-iconbtn oma-iconbtn-danger',
								title: t('action.delete'),
								'aria-label': t('action.delete'),
								onClick: () => onRemove(entry)
							}, IconTrash()) : null)),
					h('div', { className: 'oma-card-meta' },
						entry.toolCount === null ? null : h('span', null, t('meta.tools') + ' ' + String(entry.toolCount)),
						h('span', null, t('meta.skills') + ' ' + skillsSummary(entry.record, t)),
						entry.rowCount === null ? null : h('span', null, t('meta.rows') + ' ' + String(entry.rowCount))),
					entry.description === '' ? null : h('p', { className: 'oma-card-desc' }, entry.description),
					hasGuide === true ? h('div', { className: 'oma-guide-triggers' },
						h('button', { type: 'button', className: 'oma-guide-btn', onClick: () => setGuideOpen('mode') }, t('guide.mode')),
						guideUsage.trim() === '' ? null : h('button', { type: 'button', className: 'oma-guide-btn', onClick: () => setGuideOpen('usage') }, t('guide.usage'))) : null,
					guideOpen === null ? null : h(GuideDialog, {
						tab: guideOpen, setTab: setGuideOpen, onClose: () => setGuideOpen(null),
						guideMode, guideUsage, name: entry.name, t
					}),
					entry.diagnostic === null ? null : h('div', { className: 'oma-diag' }, t('diag.label') + ': ' + entry.diagnostic),
					owned !== true ? h('span', { className: 'oma-hint' }, t('hint.profile')) : null);
			}

		/** Lucide `square-pen`. Explicit size: without width/height the svg blows up to 100% and vanishes. */
		function IconPen() {
			return h('svg', { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
				h('path', { d: 'M12 20h9' }),
				h('path', { d: 'M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z' }));
		}

		/** Lucide `trash-2`. */
		function IconTrash() {
			return h('svg', { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
				h('path', { d: 'M3 6h18' }),
				h('path', { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6' }),
				h('path', { d: 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }),
				h('line', { x1: '10', y1: '11', x2: '10', y2: '17' }),
				h('line', { x1: '14', y1: '11', x2: '14', y2: '17' }));
		}

				/** Lucide copy icon. */
			function IconCopy() {
				return h('svg', { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
					h('rect', { x: '8', y: '8', width: '13', height: '13', rx: '2', ry: '2' }),
					h('path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2' }));
			}

			/**
			 * One modal primitive for every surface that interrupts the page.
			 *
			 * Matches the app's dialog behaviour: Esc and the scrim close it, Tab
			 * stays inside, the page behind stops scrolling, focus lands on the first
			 * field and returns to the trigger on close.
			 */
			function Dialog({ title, subtitle, width, closeLabel, onClose, footer, children, role, tabs }) {
				const panel = useRef(null);
				useEffect(() => {
					const previous = typeof document === 'undefined' ? null : document.activeElement;
					const body = typeof document === 'undefined' ? null : document.body;
					const overflow = body === null ? '' : body.style.overflow;
					if (body !== null) body.style.overflow = 'hidden';
					const node = panel.current;
					const visible = (el) => el !== null && el.getClientRects().length > 0;
					const target = node === null
						? null
						: [...node.querySelectorAll('[data-autofocus]:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled])')].find(visible)
							?? [...node.querySelectorAll('button:not([disabled])')].find(visible)
							?? null;
					return () => {
						if (body !== null) body.style.overflow = overflow;
						if (previous !== null && typeof previous.focus === 'function') previous.focus();
					};
				}, []);
				const onKeyDown = (event) => {
					if (event.key === 'Escape') {
						event.stopPropagation();
						onClose();
						return;
					}
					if (event.key !== 'Tab') return;
					const node = panel.current;
					if (node === null) return;
					const focusable = [...node.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')]
						.filter((el) => el.getClientRects().length > 0);
					if (focusable.length === 0) return;
					const first = focusable[0];
					const last = focusable[focusable.length - 1];
					if (event.shiftKey === true && document.activeElement === first) {
						event.preventDefault();
						last.focus();
					} else if (event.shiftKey !== true && document.activeElement === last) {
						event.preventDefault();
						first.focus();
					}
				};
				return h('div', {
					className: 'oma-dialog-scrim',
					onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); }
				},
					h('div', {
						className: 'oma-dialog',
						role: role ?? 'dialog',
						'aria-modal': 'true',
						'aria-label': title,
						style: width === undefined ? undefined : { width },
						ref: panel,
						onKeyDown,
						'data-window-drag-exclude': ''
					},
						h('div', { className: 'oma-dialog-head' },
							h('div', { className: 'oma-dialog-heading' },
								h('h2', { className: 'oma-dialog-title' }, title),
								subtitle === undefined ? null : h('p', { className: 'oma-dialog-sub' }, subtitle)),
							h('button', {
								type: 'button',
								className: 'oma-dialog-close',
								title: closeLabel,
								'aria-label': closeLabel,
								onClick: onClose
							}, h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
								h('path', { d: 'M18 6 6 18' }),
								h('path', { d: 'm6 6 12 12' })))),
						tabs === undefined ? null : tabs,
					h('div', { className: 'oma-dialog-body' }, children),
						footer === undefined ? null : h('div', { className: 'oma-dialog-foot' }, footer)));
			}

			/** Roving-tab-index tab strip for the dialog header. */
			function TabStrip({ tabs, active, onChange }) {
				const list = useRef(null);
				const move = (event, next) => {
					event.preventDefault();
					onChange(next);
					const node = list.current === null ? null : list.current.querySelector('[data-tab="' + next + '"]');
					if (node !== null && typeof node.focus === 'function') node.focus();
				};
				const onKeyDown = (event) => {
					const order = tabs.map((tab) => tab.id);
					const index = order.indexOf(active);
					if (event.key === 'ArrowRight') move(event, order[(index + 1) % order.length]);
					else if (event.key === 'ArrowLeft') move(event, order[(index - 1 + order.length) % order.length]);
					else if (event.key === 'Home') move(event, order[0]);
					else if (event.key === 'End') move(event, order[order.length - 1]);
				};
				return h('div', { className: 'oma-dialog-tabs', role: 'tablist', ref: list, onKeyDown },
					tabs.map((tab) => h('button', {
						key: tab.id,
						type: 'button',
						role: 'tab',
						id: 'oma-tab-' + tab.id,
						'aria-controls': 'oma-tabpanel-' + tab.id,
						'data-tab': tab.id,
						'aria-selected': active === tab.id ? 'true' : 'false',
						tabIndex: active === tab.id ? 0 : -1,
						className: active === tab.id ? 'oma-tab oma-tab-on' : 'oma-tab',
						onClick: () => onChange(tab.id)
					},
						tab.warn === true ? h('span', { className: 'oma-tab-dot', 'aria-hidden': 'true' }) : null,
						tab.label,
						tab.optional === true ? h('span', { className: 'oma-tab-badge' }, tab.optionalLabel) : null)));
			}

			/** Split the comma-separated draft value, or serialise it back. */
			function parsePresetList(value) {
				return String(value ?? '').split(',').map((entry) => entry.trim()).filter((entry) => entry !== '');
			}

			function serialisePresetList(items) {
				return [...new Set(items)].join(', ');
			}

			/**
			 * Multi-select for the delegation allowlist: selected roles are chips, and
			 * the picker is a fixed-position menu so the dialog's scroll container
			 * cannot clip it. The default role is pinned: it is always allowed and
			 * cannot be removed here.
			 */
			function PresetAllowlist({ value, choices, disabled, defaultId, onChange, t }) {
				const [open, setOpen] = useState(false);
				const [anchor, setAnchor] = useState(null);
				const buttonRef = useRef(null);
				const menuRef = useRef(null);
				const selected = parsePresetList(value);
				const rows = Array.isArray(choices) ? choices : [];
				const byId = new Map(rows.map((row) => [row.id, row]));
				const defined = rows.filter((row) => row.system === true);
				const custom = rows.filter((row) => row.system !== true);

				useEffect(() => {
					if (open !== true) return undefined;
					const measure = () => {
						const el = buttonRef.current;
						if (el === null) return;
						const rect = el.getBoundingClientRect();
						setAnchor({ left: rect.left, top: rect.bottom + 4, width: Math.max(rect.width, 280) });
					};
					measure();
					const onDown = (event) => {
						if (menuRef.current !== null && menuRef.current.contains(event.target)) return;
						if (buttonRef.current !== null && buttonRef.current.contains(event.target)) return;
						setOpen(false);
					};
					const onKey = (event) => {
						if (event.key !== 'Escape') return;
						event.stopPropagation();
						setOpen(false);
						if (buttonRef.current !== null) buttonRef.current.focus();
					};
					window.addEventListener('resize', measure);
					document.addEventListener('scroll', measure, true);
					document.addEventListener('mousedown', onDown);
					document.addEventListener('keydown', onKey, true);
					return () => {
						window.removeEventListener('resize', measure);
						document.removeEventListener('scroll', measure, true);
						document.removeEventListener('mousedown', onDown);
						document.removeEventListener('keydown', onKey, true);
					};
				}, [open]);

				const toggle = (id) => {
					const next = selected.includes(id) ? selected.filter((entry) => entry !== id) : [...selected, id];
					onChange(serialisePresetList(next));
				};
				const chipName = (id) => {
					const row = byId.get(id);
					if (row === undefined) return id;
					return row.name === row.id ? row.id : row.name;
				};
				const row = (entry) => {
					const checked = selected.includes(entry.id);
					const pinned = entry.id === defaultId;
					const unavailable = entry.active === false && checked !== true;
					return h('button', {
						key: entry.id,
						type: 'button',
						role: 'option',
						'aria-selected': checked ? 'true' : 'false',
						disabled: pinned || unavailable,
						className: checked ? 'oma-menu-row oma-menu-row-on' : 'oma-menu-row',
						onClick: () => toggle(entry.id)
					},
						h('span', { className: 'oma-menu-name' }, entry.name === entry.id ? entry.id : entry.name),
						h('span', { className: 'oma-menu-id' }, entry.id),
						pinned ? h('span', { className: 'oma-menu-badge' }, t('multi.default')) : null,
						entry.active === false ? h('span', { className: 'oma-menu-badge' }, t('subagent.presetInactive')) : null);
				};
				const menu = open !== true || anchor === null ? null : h('div', {
					className: 'oma-menu',
					ref: menuRef,
					role: 'listbox',
					'aria-multiselectable': 'true',
					style: { position: 'fixed', left: anchor.left + 'px', top: anchor.top + 'px', width: anchor.width + 'px', zIndex: 1200 }
				},
					rows.length === 0 ? h('div', { className: 'oma-menu-group' }, t('multi.empty')) : null,
					defined.length === 0 ? null : h('div', { className: 'oma-menu-group' }, t('subagent.systemPresets')),
					defined.map(row),
					custom.length === 0 ? null : h('div', { className: 'oma-menu-group' }, t('subagent.customPresets')),
					custom.map(row));

				return h('div', { className: 'oma-multi', 'data-disabled': disabled === true ? 'true' : 'false' },
					selected.length === 0
						? h('span', { className: 'oma-multi-empty' }, disabled === true ? t('subagent.none') : t('multi.none'))
						: selected.map((id) => h('span', {
							key: id,
							className: id === defaultId ? 'oma-chip oma-chip-default' : 'oma-chip',
							title: t('multi.lockedHint') === undefined ? id : id
						},
							h('span', { className: 'oma-chip-name' }, chipName(id)),
							id === defaultId ? h('span', { className: 'oma-chip-badge' }, t('multi.default')) : null,
							id === defaultId || disabled === true ? null : h('button', {
								type: 'button',
								className: 'oma-chip-x',
								'aria-label': t('action.delete') + ' ' + chipName(id),
								onClick: () => toggle(id)
							}, h('svg', { width: 10, height: 10, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
								h('path', { d: 'M18 6 6 18' }),
								h('path', { d: 'm6 6 12 12' }))))),
					disabled === true ? null : h('button', {
						type: 'button',
						ref: buttonRef,
						className: 'oma-multi-add',
						'aria-haspopup': 'listbox',
						'aria-expanded': open === true ? 'true' : 'false',
						onClick: () => setOpen(open !== true)
					}, open === true ? t('action.close') : t('multi.add')),
					menu);
			}

		/** Small confirm dialog for destructive or lossy actions. */
		function ConfirmDialog({ title, body, confirmLabel, cancelLabel, danger, onConfirm, onCancel }) {
			return h(Dialog, {
				title,
				width: 'min(420px, 100%)',
				role: 'alertdialog',
				closeLabel: cancelLabel,
				onClose: onCancel,
				footer: [
					h('button', { key: 'cancel', type: 'button', className: 'oma-btn', 'data-autofocus': '', onClick: onCancel }, cancelLabel),
					h('button', {
						key: 'confirm',
						type: 'button',
						className: danger === true ? 'oma-btn oma-btn-danger-solid' : 'oma-btn oma-btn-primary',
						onClick: onConfirm
					}, confirmLabel)
				]
			}, h('p', { className: 'oma-confirm-body' }, body));
		}

		/**
		 * Render the two guide texts in a modal, mirroring the built-in preset
		 * picker: tabbed (模式说明 / 如何使用), content shown as Markdown.
		 */
		function GuideDialog({ tab, setTab, onClose, guideMode, guideUsage, name, t }) {
			const active = tab === 'usage' ? guideUsage : guideMode;
			const usageExists = guideUsage.trim() !== '';
			return h(Dialog, {
				title: name,
				width: 'min(680px, 100%)',
				closeLabel: t('action.close'),
				onClose
			},
				h('div', { className: 'oma-modal-tabs', role: 'tablist' },
					h('button', {
						type: 'button',
						role: 'tab',
						'aria-selected': tab !== 'usage' ? 'true' : 'false',
						className: tab !== 'usage' ? 'oma-guide-tab oma-guide-tab-on' : 'oma-guide-tab',
						onClick: () => setTab('mode')
					}, t('guide.mode')),
					usageExists === false ? null : h('button', {
						type: 'button',
						role: 'tab',
						'aria-selected': tab === 'usage' ? 'true' : 'false',
						className: tab === 'usage' ? 'oma-guide-tab oma-guide-tab-on' : 'oma-guide-tab',
						onClick: () => setTab('usage')
					}, t('guide.usage'))),
				h('div', { className: 'oma-md-body' },
					active.trim() === '' ? h('span', { className: 'oma-hint' }, t('guide.empty')) : h(Markdown, { text: active })));
		}

		/**
		 * Minimal Markdown → React renderer for guide text: headings, bold,
		 * inline code, fenced code, lists, blockquotes, links, paragraphs.
		 * Builds elements directly (never innerHTML), so guide text can't
		 * inject markup into the app.
		 */
		function Markdown({ text }) {
			const lines = String(text).replace(/\r\n/g, '\n').split('\n');
			const out = [];
			let list = null;        // 'ul' | 'ol' pending list
			let listItems = [];
			let quote = null;       // pending blockquote lines
			let fence = null;       // pending fenced-code lines
			const flushList = () => { if (list !== null) { out.push(renderList(list, listItems, out.length)); list = null; listItems = []; } };
			const flushQuote = () => { if (quote !== null) { out.push(h('blockquote', { key: out.length }, h(Markdown, { text: quote.join('\n') }))); quote = null; } };
			for (const raw of lines) {
				const line = raw;
				if (fence !== null) {
					if (/^```/.test(line)) { out.push(h('pre', { key: out.length }, h('code', null, fence.join('\n')))); fence = null; }
					else fence.push(line);
					continue;
				}
				const fenceMatch = /^```\s*(\S*)\s*$/.exec(line);
				if (fenceMatch !== null) { flushList(); flushQuote(); fence = []; continue; }
				const heading = /^(#{1,6})\s+(.*)$/.exec(line);
				if (heading !== null) { flushList(); flushQuote(); out.push(h(`h${Math.min(heading[1].length + 1, 6)}`, { key: out.length }, inline(heading[2]))); continue; }
				const ul = /^\s*[-*+]\s+(.*)$/.exec(line);
				const ol = /^\s*\d+[.)]\s+(.*)$/.exec(line);
				if (ul !== null || ol !== null) { flushQuote(); const kind = ul !== null ? 'ul' : 'ol'; if (list !== kind) { flushList(); list = kind; } listItems.push(ul !== null ? ul[1] : ol[1]); continue; }
				const quoted = /^>\s?(.*)$/.exec(line);
				if (quoted !== null) { flushList(); (quote = quote ?? []).push(quoted[1]); continue; }
				if (line.trim() === '') { flushList(); flushQuote(); continue; }
				flushList(); flushQuote();
				out.push(h('p', { key: out.length }, inline(line)));
			}
			if (fence !== null) out.push(h('pre', { key: out.length }, h('code', null, fence.join('\n'))));
			flushList(); flushQuote();
			return h('div', { className: 'oma-md-body' }, out);
		}

		function renderList(kind, items, key) {
			return h(kind, { key }, items.map((item, index) => h('li', { key: index }, inline(item))));
		}

		/** Inline Markdown: `code`, **bold**, *italic*, [text](url). Returns element children. */
		function inline(text) {
			const nodes = [];
			const pattern = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*]+\*)|(\[[^\]]+\]\([^)\s]+\))/g;
			let last = 0;
			let match;
			while ((match = pattern.exec(text)) !== null) {
				if (match.index > last) nodes.push(text.slice(last, match.index));
				const token = match[0];
				if (token.startsWith('`')) nodes.push(h('code', { key: nodes.length }, token.slice(1, -1)));
				else if (token.startsWith('**')) nodes.push(h('strong', { key: nodes.length }, token.slice(2, -2)));
				else if (token.startsWith('*')) nodes.push(h('em', { key: nodes.length }, token.slice(1, -1)));
				else {
					const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(token);
					if (link !== null) nodes.push(h('a', { key: nodes.length, href: link[2], target: '_blank', rel: 'noreferrer noopener' }, link[1]));
					else nodes.push(token);
				}
				last = match.index + token.length;
			}
			if (last < text.length) nodes.push(text.slice(last));
			return nodes;
		}

			/** Discovery sources, mapped to their dictionary keys. */
			const SKILL_SOURCE_KEYS = {
				'project-dsh': 'skills.source.project-dsh',
				'project-agents': 'skills.source.project-agents',
				'user-dsh': 'skills.source.user-dsh',
				'user-agents': 'skills.source.user-agents',
				builtin: 'skills.source.bundled',
				bundled: 'skills.source.bundled',
				custom: 'skills.source.custom'
			};

			/** Human label for one skill source. */
			function sourceLabel(t, source) {
				const key = SKILL_SOURCE_KEYS[source];
				return key === undefined ? t('skills.source.unknown') : t(key);
			}

		/**
		 * One directory's checkbox. A record selects skill roots, so a directory is
		 * the unit of selection: a bundle skill owns its directory, while several
		 * flat Markdown skills in one root genuinely mount together.
		 */
		function SkillRow({ row, checked, t, onToggle }) {
			const names = row.skills.map((skill) => skill.name);
			const first = row.skills[0] ?? { description: '', whenToUse: null };
			const title = row.skills.map((skill) => skill.name + ': ' + skill.description).join('\n') + '\n' + row.dir;
			return h('label', { className: checked === true ? 'oma-skill oma-skill-on' : 'oma-skill', title },
				h('input', {
					type: 'checkbox',
					checked: checked === true,
					onChange: (event) => onToggle(event.target.checked)
				}),
				h('span', { className: 'oma-skill-body' },
					h('span', { className: 'oma-skill-head' },
						h('span', { className: 'oma-skill-name' }, names.join(' · ')),
						first.whenToUse === null ? null : h('span', { className: 'oma-skill-when' }, first.whenToUse),
						h('span', { className: 'oma-skill-src' }, sourceLabel(t, row.source))),
					h('span', { className: 'oma-skill-desc' }, first.description),
					names.length > 1 ? h('span', { className: 'oma-skill-dir' }, t('skills.groupHint', { n: names.length })) : null));
		}

		/** Display a path with the user's home collapsed to ~. */
	function tildePath(path) {
		if (typeof path !== 'string') return '';
		return path.replace(/^\/(?:Users|home)\/[^/]+/, '~');
	}

		/** Rows per dimension, with a fallback for a Host that sends flat entries. */
			function normaliseScopes(value) {
				if (Array.isArray(value?.scopes) && value.scopes.length > 0) {
					return value.scopes.map((scope) => ({
						scope: scope?.scope === 'project' ? 'project' : 'global',
						dirs: Array.isArray(scope?.dirs) ? scope.dirs.filter((dir) => typeof dir === 'string') : [],
						entries: Array.isArray(scope?.entries) ? scope.entries : [],
						count: typeof scope?.count === 'number' ? scope.count : 0
					}));
				}
				const entries = Array.isArray(value?.entries) ? value.entries : [];
				const pick = (name) => entries.filter((entry) => (entry?.scope === 'project' ? 'project' : 'global') === name);
				const globalEntries = pick('global');
				const projectEntries = pick('project');
				const countOf = (rows) => rows.reduce((total, row) => total + (Array.isArray(row?.skills) ? row.skills.length : 0), 0);
				return [
					{ scope: 'global', dirs: [], entries: globalEntries, count: countOf(globalEntries) },
					{ scope: 'project', dirs: [], entries: projectEntries, count: countOf(projectEntries) }
				];
			}

			/** Count skills across grouped entries. */
			function skillCountOf(entries) {
				return entries.reduce((total, entry) => total + (Array.isArray(entry?.skills) ? entry.skills.length : 0), 0);
			}

			/**
			 * Skill source picker: one exclusive choice (none / all / picked) and a
			 * body that explains the choice. Discovery only needs to be interactive
			 * when the role picks individual roots, so the list appears there and the
			 * other two states stay one line of prose.
			 */
			function SkillField({ draft, patchSkills, t, workspaceCwd, showLabel }) {
				const [state, setState] = useState({ status: 'loading', scopes: [], cwd: '', error: null, stale: false });
				const [query, setQuery] = useState('');

				const load = useCallback(async () => {
					setState((previous) => ({ ...previous, status: 'loading', error: null }));
					try {
						const cwd = typeof workspaceCwd === 'function' ? workspaceCwd() : undefined;
						const value = await post('skills', typeof cwd === 'string' && cwd !== '' ? { cwd } : {});
						setState({
							status: 'ready',
							scopes: normaliseScopes(value),
							cwd: typeof value?.cwd === 'string' ? value.cwd : '',
							error: null,
							stale: false
						});
					} catch (failure) {
						setState({ status: 'error', scopes: [], cwd: '', error: failure.message, stale: failure.message === 'HTTP 404' });
					}
				}, [workspaceCwd]);

				useEffect(() => {
					load();
				}, [load]);

				const mode = draft.skills.mode;
				const dirs = draft.skills.dirs;
				const scopes = state.scopes;
				const allEntries = useMemo(() => scopes.flatMap((scope) => scope.entries), [scopes]);
				const totalSkills = skillCountOf(allEntries);
				const globalSkills = skillCountOf(scopes.filter((scope) => scope.scope === 'global').flatMap((scope) => scope.entries));
				const projectSkills = skillCountOf(scopes.filter((scope) => scope.scope === 'project').flatMap((scope) => scope.entries));
				const visibleScopes = useMemo(() => {
					const needle = query.trim().toLowerCase();
					const keep = (entry) => needle === '' || entry.skills.some((skill) => (skill.name + '\n' + skill.description).toLowerCase().includes(needle));
					return scopes
						.map((scope) => ({ ...scope, visible: scope.entries.filter(keep) }))
						.filter((scope) => scope.visible.length > 0);
				}, [scopes, query]);
				const known = useMemo(() => new Set(allEntries.map((entry) => entry.dir)), [allEntries]);
				const picked = mode === 'isolated' ? dirs.filter((dir) => known.has(dir)).length : 0;
				const extraDirs = dirs.filter((dir) => known.has(dir) !== true);
				const loading = state.status === 'loading' && scopes.length === 0;
				const selectable = visibleScopes.flatMap((scope) => scope.visible);

				const toggle = (dir, on) => {
					const next = on ? [...new Set([...dirs, dir])] : dirs.filter((entry) => entry !== dir);
					patchSkills({ dirs: next, mode: next.length === 0 ? 'none' : 'isolated' });
				};
				const selectAll = () => patchSkills({ mode: 'isolated', dirs: [...new Set([...dirs, ...selectable.map((entry) => entry.dir)])] });
				const modes = [['none', t('skills.none')], ['default', t('skills.default')], ['isolated', t('skills.isolated')]];

				const picker = loading
					? h('div', { className: 'oma-skill-loading' }, h('span', { className: 'oma-spin', 'aria-hidden': 'true' }), t('skills.refreshing'))
					: h('div', null,
						h('div', { className: 'oma-skill-toolbar' },
							h('div', { className: 'oma-search-wrap' },
								h('input', {
									className: 'oma-search',
									value: query,
									placeholder: t('skills.search'),
									'aria-label': t('skills.search'),
									onChange: (event) => setQuery(event.target.value)
								}),
								query === '' ? null : h('button', {
									type: 'button',
									className: 'oma-search-clear',
									title: t('action.clearSearch'),
									'aria-label': t('action.clearSearch'),
									onClick: () => setQuery('')
								}, h('svg', { width: 12, height: 12, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
									h('path', { d: 'M18 6 6 18' }),
									h('path', { d: 'm6 6 12 12' })))),
							h('button', { type: 'button', className: 'oma-btn oma-btn-sm', onClick: load, disabled: state.status === 'loading' },
								state.status === 'loading' ? t('skills.refreshing') : t('skills.refresh')),
							h('button', { type: 'button', className: 'oma-btn oma-btn-sm', onClick: selectAll }, t('skills.selectAll')),
							h('button', { type: 'button', className: 'oma-btn oma-btn-sm', onClick: () => patchSkills({ dirs: [], mode: 'none' }) }, t('skills.clear'))),
						totalSkills === 0
							? h('div', { className: 'oma-skill-empty' }, t('skills.empty'))
							: visibleScopes.length === 0
								? h('div', { className: 'oma-skill-empty' }, t('skills.filteredNone'))
								: h('div', { className: 'oma-skill-list' },
									visibleScopes.map((scope) => h('div', { className: 'oma-skill-group', key: scope.scope },
										h('div', { className: 'oma-skill-grouphead' },
											h('span', { className: 'oma-skill-grouptitle' }, scope.scope === 'project' ? t('skills.group.project') : t('skills.group.global')),
											h('span', { className: 'oma-skill-groupcount' }, String(skillCountOf(scope.visible))),
											h('span', { className: 'oma-skill-groupdirs', title: scope.dirs.join('\n') }, scope.scope === 'project' ? tildePath(state.cwd) : scope.dirs.map(tildePath).join(' · '))),
										scope.visible.map((entry) => h(SkillRow, {
											key: entry.dir,
											row: entry,
											checked: dirs.includes(entry.dir),
											t,
											onToggle: (on) => toggle(entry.dir, on)
										}))))),
						h('div', { className: 'oma-skill-toolbar' },
							h('span', { className: 'oma-skill-count' }, picked > 0 ? t('skills.countLine', { n: picked, g: globalSkills, p: projectSkills }) : t('skills.countLineTotal', { g: globalSkills, p: projectSkills }))));

				const body = mode === 'none'
					? h('div', { className: 'oma-mode-note' }, h('span', null, t('skills.noneHint')))
					: mode === 'default'
						? h('div', { className: 'oma-mode-note' },
							h('span', null,
								h('strong', null, loading ? t('skills.refreshing') : t('skills.defaultCount', { n: totalSkills, g: globalSkills, p: projectSkills })),
								' · ',
								t('skills.defaultHint')),
							h('button', { type: 'button', className: 'oma-linkbtn', onClick: () => patchSkills({ mode: 'isolated' }) }, t('skills.switchPicked')))
						: picker;

				const banner = state.status !== 'error'
					? null
					: h('div', { className: 'oma-skill-error', role: 'alert' },
						h('span', null, state.stale === true ? t('error.skillsStale') : t('error.skills') + ': ' + state.error),
						h('button', { type: 'button', className: 'oma-linkbtn', onClick: load }, t('action.retry')));

				const extras = mode !== 'isolated' || loading ? null : h('div', { className: 'oma-dirs', style: { marginTop: 7 } },
					extraDirs.length === 0 ? null : h('span', { className: 'oma-label' }, t('skills.other')),
					extraDirs.length === 0 ? null : h('span', { className: 'oma-hint' }, t('skills.otherHint')),
					extraDirs.map((dir) => {
						const index = draft.skills.dirs.indexOf(dir);
						return h('div', { className: 'oma-dir-row', key: 'extra-' + String(index) },
							h('input', {
								className: 'oma-input',
								value: dir,
								placeholder: '/Users/you/skills/researcher',
								'aria-label': t('skills.dirs'),
								onChange: (event) => {
									const next = [...draft.skills.dirs];
									next[index] = event.target.value;
									patchSkills({ dirs: next });
								}
							}),
							h('button', {
								type: 'button',
								className: 'oma-iconbtn oma-iconbtn-danger',
								title: t('action.delete'),
								'aria-label': t('action.delete'),
								onClick: () => patchSkills({ dirs: draft.skills.dirs.filter((_entry, position) => position !== index) })
							}, IconTrash()));
					}),
					h('div', null,
						h('button', {
							type: 'button',
							className: 'oma-btn oma-btn-sm',
							onClick: () => patchSkills({ dirs: [...draft.skills.dirs, ''] })
						}, t('action.addDir'))));

				return h('div', { className: 'oma-field oma-field-span' },
					showLabel === false ? null : h('span', { className: 'oma-label' }, t('field.skills')),
					h('div', { className: 'oma-seg', role: 'group', 'aria-label': t('field.skills') },
						modes.map(([value, label]) => h('button', {
							key: value,
							type: 'button',
							'aria-pressed': mode === value ? 'true' : 'false',
							className: mode === value ? 'oma-seg-btn oma-seg-btn-on' : 'oma-seg-btn',
							onClick: () => patchSkills({ mode: value })
						}, label))),
					banner,
					body,
					extras);
			}


		/* ------------------------------------------------------------------ */
		/* Editor                                                             */
		/* ------------------------------------------------------------------ */

			function Editor({ draft, setDraft, editing, t, onSave, error, workspaceCwd, idProblem, nameProblem, presetChoices, tab }) {
				const patch = (fields) => setDraft({ ...draft, ...fields });
				const patchTool = (key, value) => setDraft({ ...draft, tools: { ...draft.tools, [key]: value } });
				const patchSubagent = (fields) => setDraft({ ...draft, subagent: { ...draft.subagent, ...fields } });
				const patchSkills = (fields) => setDraft({ ...draft, skills: { ...draft.skills, ...fields } });
				const provider = draft.subagent.provider;
				const isPi = provider === 'pi';
				const spawnOnly = provider === 'spawn';
				const choices = Array.isArray(presetChoices) ? presetChoices : [];
				const systemChoices = choices.filter((row) => row.system === true);
				const customChoices = choices.filter((row) => row.system !== true);
				const chosenKnown = choices.some((row) => row.id === draft.subagent.agentPreset);
				const allow = parsePresetList(draft.subagent.allowedAgentPresets);
				const presetLabel = (row) => (row.name === row.id ? row.id : row.name + ' · ' + row.id)
					+ (row.active === false ? ' · ' + t('subagent.presetInactive') : '');
				const presetOptions = [
					h('option', { key: 'inherit', value: '' }, t('subagent.inherit')),
					draft.subagent.agentPreset !== '' && chosenKnown !== true
						? h('option', { key: 'missing', value: draft.subagent.agentPreset }, draft.subagent.agentPreset + ' · ' + t('subagent.presetInactive'))
						: null,
					systemChoices.length === 0 ? null : h('optgroup', { key: 'system', label: t('subagent.systemPresets') },
						systemChoices.map((row) => h('option', { key: row.id, value: row.id, disabled: row.active === false }, presetLabel(row)))),
					customChoices.length === 0 ? null : h('optgroup', { key: 'custom', label: t('subagent.customPresets') },
						customChoices.map((row) => h('option', { key: row.id, value: row.id, disabled: row.active === false }, presetLabel(row))))
				];

				// The default is always part of a non-empty allowlist; keep the draft in
				// that shape so the chips show what the tool will actually accept.
				const changeDefault = (id) => {
					const next = id === '' || allow.length === 0 || allow.includes(id) ? allow : [id, ...allow];
					patchSubagent({ agentPreset: id, allowedAgentPresets: serialisePresetList(next) });
				};
				const changeAllow = (next) => {
					const list = parsePresetList(next);
					const id = draft.subagent.agentPreset;
					patchSubagent({ allowedAgentPresets: serialisePresetList(id !== '' && list.length > 0 && !list.includes(id) ? [id, ...list] : list) });
				};
				const defaultName = draft.subagent.agentPreset === ''
					? ''
					: (choices.find((row) => row.id === draft.subagent.agentPreset)?.name ?? draft.subagent.agentPreset);
				const summary = [
					draft.subagent.agentPreset === '' ? t('subagent.sum.inherit') : t('subagent.sum.default', { name: defaultName }),
					allow.length === 0 ? t('subagent.sum.unnamed') : t('subagent.sum.named', { n: allow.length }),
					draft.subagent.maxDepth === '' ? t('subagent.sum.depthHost') : t('subagent.sum.depth', { n: draft.subagent.maxDepth }),
					t('multi.lockedHint')
				];
				const rootRef = useRef(null);
				useEffect(() => {
					// A new tab starts at the top; the dialog body is the shared scroller.
					const body = rootRef.current === null ? null : rootRef.current.closest('.oma-dialog-body');
					if (body !== null) body.scrollTop = 0;
				}, [tab]);
				const controls = {
					className: 'oma-form',
					ref: rootRef,
					onKeyDown: (event) => {
						if ((event.metaKey === true || event.ctrlKey === true) && event.key === 'Enter') {
							event.preventDefault();
							onSave();
						}
					}
				};

				const identity = h('div', { className: 'oma-tab-panel', role: 'tabpanel', id: 'oma-tabpanel-identity', 'aria-labelledby': 'oma-tab-identity', 'aria-label': t('tab.identity'), hidden: tab !== 'identity' },
					h('div', { className: 'oma-grid' },
						h(Field, { label: t('field.id'), hint: editing ? undefined : t('hint.id') },
							h('input', {
								className: 'oma-input',
								value: draft.id,
								disabled: editing === true,
								'data-autofocus': editing === true ? undefined : '',
								placeholder: 'researcher',
								onChange: (event) => patch({ id: event.target.value })
							}),
							idProblem === undefined ? null : h('span', { className: 'oma-field-error' }, idProblem)),
						h(Field, { label: t('field.name') },
							h('input', {
								className: 'oma-input',
								value: draft.name,
								placeholder: '研究员',
								onChange: (event) => patch({ name: event.target.value })
							}),
							nameProblem === undefined ? null : h('span', { className: 'oma-field-error' }, nameProblem)),
						h(Field, { className: 'oma-field-span', label: t('field.description') },
							h('input', {
								className: 'oma-input',
								value: draft.description,
								onChange: (event) => patch({ description: event.target.value })
							}))),
					h(Field, { label: t('field.persona'), hint: t('hint.persona') },
						h('textarea', {
							className: 'oma-textarea',
							value: draft.personaPrefix,
							onChange: (event) => patch({ personaPrefix: event.target.value })
						})));

				const capabilities = h('div', { className: 'oma-tab-panel', role: 'tabpanel', id: 'oma-tabpanel-capabilities', 'aria-labelledby': 'oma-tab-capabilities', 'aria-label': t('tab.capabilities'), hidden: tab !== 'capabilities' },
					h('div', { className: 'oma-block' },
						h('h3', { className: 'oma-block-title' }, t('block.tools')),
						h('div', { className: 'oma-checks' },
							h(Check, { label: t('tools.web'), checked: draft.tools.web, onChange: (value) => patchTool('web', value) }),
							h(Check, { label: t('tools.bash'), checked: draft.tools.bash, onChange: (value) => patchTool('bash', value) }),
							h(Check, { label: t('tools.jobs'), checked: draft.tools.jobs, onChange: (value) => patchTool('jobs', value) }),
							h(Check, { label: t('tools.todo'), checked: draft.tools.todo, onChange: (value) => patchTool('todo', value) }),
							h(Check, { label: t('tools.askUser'), checked: draft.tools.askUser, onChange: (value) => patchTool('askUser', value) }),
							h(Check, { label: t('tools.present'), checked: draft.tools.present, onChange: (value) => patchTool('present', value) })),
						h('div', { className: 'oma-radios', style: { marginTop: 2 } },
							FS_CHOICES.map((choice) => h(Radio, {
								key: choice,
								name: 'oma-fs',
								label: t('fs.' + choice),
								checked: draft.tools.fs === choice,
								onChange: () => patchTool('fs', choice)
							})))),
					h('div', { className: 'oma-block' },
						h('h3', { className: 'oma-block-title' }, t('field.skills')),
						h(SkillField, { draft, patchSkills, t, workspaceCwd, showLabel: false })),
					h('div', { className: 'oma-block' },
						h('h3', { className: 'oma-block-title' }, t('block.subagent')),
						h('div', { className: 'oma-grid' },
							h(Field, { label: t('subagent.provider') },
								h('select', {
									className: 'oma-select',
									value: provider,
									onChange: (event) => patchSubagent({ provider: event.target.value, agentPreset: event.target.value === 'spawn' ? draft.subagent.agentPreset : '' })
								},
									h('option', { value: 'none' }, t('subagent.none')),
									h('option', { value: 'spawn' }, t('subagent.spawn')),
									h('option', { value: 'pi' }, t('subagent.pi')))),
							provider === 'none' ? null : h(Field, { label: t('subagent.toolName') },
								h('input', {
									className: 'oma-input',
									value: draft.subagent.toolName,
									onChange: (event) => patchSubagent({ toolName: event.target.value })
								}))),
						spawnOnly === true ? h('div', { className: 'oma-grid oma-grid-3' },
							h(Field, { label: t('subagent.agentPreset') },
								h('select', {
									className: 'oma-select',
									value: draft.subagent.agentPreset,
									onChange: (event) => changeDefault(event.target.value)
								}, presetOptions)),
							h(Field, { label: t('subagent.presets'), tip: { label: t('tip.help'), lines: summary } },
								h(PresetAllowlist, {
									value: draft.subagent.allowedAgentPresets,
									choices,
									disabled: false,
									defaultId: draft.subagent.agentPreset,
									onChange: changeAllow,
									t
								})),
							h(Field, { label: t('subagent.maxDepth') },
								h('input', {
									className: 'oma-input',
									value: draft.subagent.maxDepth,
									inputMode: 'numeric',
									onChange: (event) => patchSubagent({ maxDepth: event.target.value })
								}))) : null,
	
						provider === 'none' ? h('p', { className: 'oma-hint' }, t('subagent.noneHint')) : null,
						isPi === true ? h('p', { className: 'oma-hint' }, t('subagent.piNote')) : null));

				const guide = h('div', { className: 'oma-tab-panel', role: 'tabpanel', id: 'oma-tabpanel-guide', 'aria-labelledby': 'oma-tab-guide', 'aria-label': t('tab.guide'), hidden: tab !== 'guide' },
					h('p', { className: 'oma-hint' }, t('tab.guideHint')),
					h(Field, { label: t('field.guideMode') },
						h('textarea', {
							className: 'oma-textarea',
							value: draft.guideMode,
							onChange: (event) => patch({ guideMode: event.target.value })
						})),
					h(Field, { label: t('field.guideUsage') },
						h('textarea', {
							className: 'oma-textarea',
							value: draft.guideUsage,
							onChange: (event) => patch({ guideUsage: event.target.value })
						})));

				// Every panel stays mounted: switching tabs keeps skill discovery, scroll
				// position and focus order intact; only visibility changes.
				return h('div', controls, identity, capabilities, guide,
					error === null ? null : h('div', { className: 'oma-error', role: 'alert' }, error));
			}


		/* ------------------------------------------------------------------ */
		/* Section                                                            */
		/* ------------------------------------------------------------------ */

		function OmaStudioSection({ t, workspaceCwd }) {
			const [entries, setEntries] = useState([]);
			const [total, setTotal] = useState(0);
			const [status, setStatus] = useState('loading');
			const [error, setError] = useState(null);
			const [query, setQuery] = useState('');
			const [showSystem, setShowSystem] = useState(false);
			const [editor, setEditor] = useState(null);
			const [saving, setSaving] = useState(false);
			const [saveError, setSaveError] = useState(null);
			const [confirming, setConfirming] = useState(null);
			const [presetChoices, setPresetChoices] = useState([]);
			const [tab, setTab] = useState('identity');
			const [attempted, setAttempted] = useState(false);

			/** Read the roster; includeSystem adds the shipped presets. Every custom
			 * preset is always returned, including ones switched off for chat. */
			const load = useCallback(async (includeSystem = false) => {
				setStatus('loading');
				try {
					const value = await post('list', { includeSystem });
					setEntries(Array.isArray(value?.entries) ? value.entries : []);
					setTotal(value?.total ?? 0);
					setPresetChoices(Array.isArray(value?.inventory) ? value.inventory : []);
					setStatus('ready');
					setError(null);
				} catch (failure) {
					setStatus('error');
					setError(failure.message);
				}
			}, []);

			useEffect(() => {
				load(false);
			}, [load]);

			// The agent can create or edit presets from any conversation, so the
			// panel refreshes when it regains attention instead of showing a stale
			// roster until the next click.
			useEffect(() => {
				let last = Date.now();
				const refresh = () => {
					if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
					if (Date.now() - last < 1500) return;
					last = Date.now();
					load(showSystem);
				};
				window.addEventListener('focus', refresh);
				document.addEventListener('visibilitychange', refresh);
				return () => {
					window.removeEventListener('focus', refresh);
					document.removeEventListener('visibilitychange', refresh);
				};
			}, [load, showSystem]);

			const visible = useMemo(() => {
				const needle = query.trim().toLowerCase();
				if (needle === '') return entries;
				return entries.filter((entry) => (entry.name + '\n' + entry.id + '\n' + entry.description + '\n' + (entry.record?.persona?.prefix ?? '')).toLowerCase().includes(needle));
			}, [entries, query]);

			const dirty = editor !== null && JSON.stringify(editor.draft) !== editor.baseline;

			const problemOf = (draft, key) => {
				if (key === 'id' && PRESET_ID.test(draft.id.trim()) !== true) return t('error.id');
				if (key === 'name' && draft.name.trim() === '') return t('error.name');
				if (key === 'save' && draft.skills.mode === 'isolated' && draft.skills.dirs.every((dir) => dir.trim() === '')) return t('error.dirs');
				return undefined;
			};

			const openEditor = (draft, editing) => {
				setSaveError(null);
				setAttempted(false);
				setTab('identity');
				setEditor({ draft, editing, baseline: JSON.stringify(draft) });
			};

			// New roles delegate to the native DSH preset by default instead of
			// inheriting the parent (which would hand every child this role's own
			// subagent tool). The field stays editable, and empty still inherits.
			const freshDraft = () => {
				const draft = emptyDraft();
				if (presetChoices.some((row) => row.id === 'standard' && row.active !== false)) draft.subagent.agentPreset = 'standard';
				return draft;
			};

			const requestClose = () => {
				if (editor === null || saving === true) return;
				if (dirty === true) setConfirming({ kind: 'discard' });
				else setEditor(null);
			};

			const save = async () => {
				if (editor === null) return;
				const skillProblem = problemOf(editor.draft, 'save');
				const identityProblem = problemOf(editor.draft, 'id') ?? problemOf(editor.draft, 'name');
				const problem = skillProblem ?? identityProblem;
				if (problem !== undefined) {
					// Send the user to the tab that owns the problem instead of leaving
					// the error under a panel they cannot see.
					setAttempted(true);
					setTab(skillProblem !== undefined ? 'capabilities' : 'identity');
					setSaveError(problem);
					return;
				}
				setSaving(true);
				setSaveError(null);
				try {
					await post('save', { id: editor.draft.id.trim(), record: recordOf(editor.draft) });
					setEditor(null);
					await load(showSystem);
				} catch (failure) {
					setSaveError(t('error.save') + ': ' + failure.message);
				} finally {
					setSaving(false);
				}
			};

			const remove = async (entry) => {
				setConfirming({ kind: 'remove', entry });
			};

			const duplicate = (entry) => {
				const draft = draftOf(entry.record);
				const taken = new Set(entries.map((row) => row.id));
				let id = draft.id + '-copy';
				let suffix = 2;
				while (taken.has(id)) {
					id = draft.id + '-copy-' + String(suffix);
					suffix += 1;
				}
				draft.id = id;
				draft.name = (draft.name === '' ? id : draft.name) + ' 副本';
				openEditor(draft, false);
			};

			const toggleChat = async (entry) => {
				try {
					await post('chat-visible', { id: entry.id, chat: entry.chat !== true });
					await load(showSystem);
				} catch (failure) {
					setStatus('error');
					setError(failure.message);
				}
			};

			const confirmAction = async () => {
				const current = confirming;
				setConfirming(null);
				if (current === null) return;
				if (current.kind === 'discard') {
					setEditor(null);
					return;
				}
				try {
					await post('remove', { id: current.entry.id });
					if (editor !== null && editor.draft.id === current.entry.id) setEditor(null);
					await load(showSystem);
				} catch (failure) {
					setStatus('error');
					setError(failure.message);
				}
			};

			const idInvalid = editor !== null && editor.draft.id.trim() !== '' && PRESET_ID.test(editor.draft.id.trim()) !== true;
			const nameMissing = editor !== null && editor.draft.name.trim() === '';
			const skillsMissing = editor !== null && editor.draft.skills.mode === 'isolated' && editor.draft.skills.dirs.every((dir) => dir.trim() === '');
			const tabRows = [
				{ id: 'identity', label: t('tab.identity'), warn: attempted === true && (idInvalid || nameMissing) },
				{ id: 'capabilities', label: t('tab.capabilities'), warn: attempted === true && skillsMissing },
				{ id: 'guide', label: t('tab.guide'), optional: true, optionalLabel: t('tab.optional') }
			];

			return h('section', { className: 'oma-section' },
				h('div', { className: 'oma-head' },
					h('h1', { className: 'oma-title' }, t('title')),
					h('p', { className: 'oma-subtitle' }, t('subtitle'))),
				h('div', { className: 'oma-toolbar' },
					h('div', { className: 'oma-search-wrap' },
						h('input', {
							className: 'oma-search',
							value: query,
							placeholder: t('search.placeholder'),
							'aria-label': t('search.placeholder'),
							onChange: (event) => setQuery(event.target.value)
						}),
						query === '' ? null : h('button', {
							type: 'button',
							className: 'oma-search-clear',
							title: t('action.clearSearch'),
							'aria-label': t('action.clearSearch'),
							onClick: () => setQuery('')
						}, h('svg', { width: 12, height: 12, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
							h('path', { d: 'M18 6 6 18' }),
							h('path', { d: 'm6 6 12 12' })))),
					h('span', { className: 'oma-skill-count', title: t('search.count', { shown: visible.length, total: entries.length }) }, query.trim() === '' ? t('search.total', { n: entries.length }) : t('search.count', { shown: visible.length, total: entries.length })),
					h('label', { className: 'oma-check', title: t('action.showSystem') },
						h('input', {
							type: 'checkbox',
							checked: showSystem,
							onChange: (event) => {
								const next = event.target.checked;
								setShowSystem(next);
								load(next);
							}
						}),
						h('span', null, t('action.showSystem'))),
					h('button', {
						type: 'button',
						className: 'oma-iconbtn',
						title: t('action.refresh'),
						'aria-label': t('action.refresh'),
						onClick: () => load(showSystem)
					}, h('svg', { viewBox: '0 0 24 24', width: 15, height: 15, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
						h('path', { d: 'M20.49 15a9 9 0 1 1-2.12-9.36L23 10' }),
						h('path', { d: 'M23 4 23 10 17 10' }))),
					h('button', {
						type: 'button',
						className: 'oma-btn oma-btn-primary oma-btn-sm',
						onClick: () => openEditor(freshDraft(), false)
					},
						h('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
							h('path', { d: 'M12 5v14' }),
							h('path', { d: 'M5 12h14' })),
						t('action.new'))),
				error === null ? null : h('div', { className: 'oma-error', role: 'alert' },
					t('error.load') + ': ' + error,
					' ',
					h('button', { type: 'button', className: 'oma-linkbtn', onClick: () => load(showSystem) }, t('action.retry'))),
				editor === null ? null : h(Dialog, {
					title: editor.editing ? t('editor.edit') : t('editor.create'),
					subtitle: editor.editing ? editor.draft.id : t('editor.createSubtitle'),
					width: 'min(920px, 100%)',
					closeLabel: t('action.close'),
					onClose: requestClose,
					tabs: h(TabStrip, { tabs: tabRows, active: tab, onChange: setTab }),
					footer: [
						dirty === true ? h('span', { key: 'dirty', className: 'oma-dialog-status' }, h('span', { className: 'oma-tab-dot', 'aria-hidden': 'true' }), t('editor.unsaved')) : null,
						h('span', { key: 'spacer', style: { flex: 1 } }),
						h('button', { key: 'cancel', type: 'button', className: 'oma-btn', onClick: requestClose, disabled: saving === true }, t('action.cancel')),
						h('button', { key: 'save', type: 'button', className: 'oma-btn oma-btn-primary', title: '⌘ + Enter', onClick: save, disabled: saving === true }, saving === true ? t('action.saving') : t('action.save'))
					]
				}, h(Editor, {
					draft: editor.draft,
					setDraft: (draft) => setEditor({ ...editor, draft }),
					editing: editor.editing,
					t,
					tab,
					workspaceCwd,
					presetChoices,
					idProblem: editor.draft.id.trim() === '' ? undefined : problemOf(editor.draft, 'id'),
					nameProblem: editor.draft.name.trim() === '' ? undefined : problemOf(editor.draft, 'name'),
					onSave: save,
					error: saveError
				})),
				status === 'loading' && entries.length === 0
					? h('div', { className: 'oma-loading' }, h('span', { className: 'oma-spin', 'aria-hidden': 'true' }), t('loading'))
					: null,
				visible.length === 0 && !(status === 'loading' && entries.length === 0) ? h('div', { className: 'oma-empty' },
					h('p', { className: 'oma-empty-title' }, total === 0 ? t('empty.title') : t('empty.filtered')),
					h('p', { className: 'oma-empty-body' }, total === 0 ? t('empty.body') : t('empty.filteredBody')),
					total === 0 ? h('div', { className: 'oma-empty-cta' },
						h('button', { type: 'button', className: 'oma-btn oma-btn-primary', onClick: () => openEditor(freshDraft(), false) }, t('action.new'))) : null) : h('div', { className: 'oma-list' },
					visible.map((entry) => h(Card, {
						key: entry.id,
						entry,
						t,
						onToggleChat: toggleChat,
						onEdit: (target) => openEditor(draftOf(target.record), true),
						onDuplicate: duplicate,
						onRemove: remove
					}))),
				confirming === null ? null : h(ConfirmDialog, {
					title: confirming.kind === 'discard' ? t('confirm.discardTitle') : t('confirm.remove').replace('{name}', confirming.entry.name),
					body: confirming.kind === 'discard' ? t('confirm.discardBody') : t('confirm.removeBody'),
					confirmLabel: confirming.kind === 'discard' ? t('action.discard') : t('action.remove'),
					cancelLabel: confirming.kind === 'discard' ? t('action.keepEditing') : t('action.cancel'),
					danger: true,
					onConfirm: confirmAction,
					onCancel: () => setConfirming(null)
				}));
		}
			/** The market page: the roster in a full-height main panel. */
			function OmaStudioPage({ t, workspaceCwd }) {
				return h('section', { className: 'oma-page' },
					h('div', { className: 'oma-page-body' },
						h(OmaStudioSection, { t, workspaceCwd })));
			}

			/** Sidebar row icon: lucide users-round, sized by the sidebar. */
			function PanelIcon({ size }) {
				const px = typeof size === 'number' ? size : 18;
				return h('svg', {
					width: px,
					height: px,
					viewBox: '0 0 24 24',
					fill: 'none',
					stroke: 'currentColor',
					strokeWidth: 2,
					strokeLinecap: 'round',
					strokeLinejoin: 'round',
					'aria-hidden': 'true'
				},
					h('path', { d: 'M18 21a8 8 0 0 0-16 0' }),
					h('circle', { cx: '10', cy: '8', r: '5' }),
					h('path', { d: 'M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3' }));
			}

		return {
			inject: ['slots', 'locale'],
			apply(ctx) {
				const style = ensureCss();
				if (style !== undefined) {
					ctx.effect(() => () => {
						style.remove();
					}, 'oma-studio: styles');
				}
				ctx.effect(() => ctx.locale.register(NS, DICT), 'oma-studio: dictionaries');
				const t = ctx.locale.bind(NS);
				// Project skill roots depend on the workspace, and the Host process
				// cwd is not it. Ask the workspace service when the profile mounts
				// one; without it the Host falls back to its own cwd.
				// The workspace the user is actually looking at, so project skill
				// roots match the session rather than the Host process directory:
				// the retained main session knows its cwd, and the workspace list
				// is the fallback. Shapes are probed defensively because both
				// services are optional to this plugin.
				const workspaceCwd = () => {
					try {
						const sessions = ctx.get('sessions')?.list?.getSnapshot?.()?.byId;
						const main = sessions === null || typeof sessions !== 'object'
							? undefined
							: Object.values(sessions).find((row) => (row?.retainedBy?.mainView ?? 0) > 0);
						if (typeof main?.cwd === 'string' && main.cwd !== '') return main.cwd;
						const items = ctx.get('workspaces')?.list?.getSnapshot?.()?.items;
						if (Array.isArray(items) !== true) return undefined;
						const sessionId = typeof main?.id === 'string' ? main.id : undefined;
						const chosen = (sessionId === undefined ? undefined : items.find((item) => Array.isArray(item?.sessionIds) && item.sessionIds.includes(sessionId)))
							?? items.find((item) => typeof item?.path === 'string' && item.path !== '');
						if (chosen === undefined) return undefined;
						return typeof chosen.path === 'string' ? chosen.path : undefined;
					} catch {
						return undefined;
					}
				};
				// The market is a main panel with its own sidebar row, not a Settings
				// section: one click from anywhere, and the roster gets the full width
				// instead of the settings column.
				ctx.effect(() => {
					const unpinRow = ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
						name: 'sidebar.panellist',
						id: PANEL_ID,
						order: 20,
						label: () => t('nav'),
						locale: NS
					}, PanelIcon));
					const unpinPage = ctx.slots.inject('main', () => ctx.slots.register({
						name: 'main',
						key: PANEL_ID,
						locale: NS,
						inject: () => ({ workspaceCwd })
					}, OmaStudioPage));
					return () => {
						unpinRow();
						unpinPage();
					};
				}, 'oma-studio: expert market page');
			}
		};
	}
});
