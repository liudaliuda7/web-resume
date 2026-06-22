import { Localizable } from '@/types/blocks';

/**
 * UI 界面文字翻译字典
 * 所有在页面上展示的按钮、标签、提示等文字集中管理于此。
 * 使用方式: const { t } = useLocale(); <Button>{t(UI.save)}</Button>
 * 默认中文，跟随 useI18nStore.currentLocale 切换。
 */
export const UI = {
  // App
  appName: { zh: '简历编辑器', en: 'ResumeBuilder' } as Localizable,

  // Header buttons
  newResume: { zh: '新建', en: 'New' } as Localizable,
  save: { zh: '保存', en: 'Save' } as Localizable,
  saving: { zh: '保存中...', en: 'Saving...' } as Localizable,
  exportPdf: { zh: '导出 PDF', en: 'Export PDF' } as Localizable,
  importPdf: { zh: '导入 PDF', en: 'Import PDF' } as Localizable,
  insights: { zh: '洞察', en: 'Insights' } as Localizable,
  plugins: { zh: '插件', en: 'Plugins' } as Localizable,
  share: { zh: '分享', en: 'Share' } as Localizable,
  history: { zh: '历史', en: 'History' } as Localizable,
  viewOnly: { zh: '只读', en: 'View Only' } as Localizable,
  myResumes: (count: number): Localizable => ({
    zh: `我的简历 (${count})`,
    en: `My Resumes (${count})`,
  }),
  savedSuccess: { zh: '保存成功', en: 'Saved successfully' } as Localizable,
  failedToSave: { zh: '保存失败', en: 'Failed to save' } as Localizable,
  failedToLoad: { zh: '加载简历失败', en: 'Failed to load resume' } as Localizable,

  // Editor tabs
  tabContent: { zh: '内容', en: 'Content' } as Localizable,
  tabDesign: { zh: '设计', en: 'Design' } as Localizable,
  tabAiOptimize: { zh: 'AI 优化', en: 'AI Optimize' } as Localizable,

  // Login page
  signIn: { zh: '登录', en: 'Sign In' } as Localizable,
  signingIn: { zh: '登录中...', en: 'Signing in...' } as Localizable,
  email: { zh: '邮箱', en: 'Email' } as Localizable,
  password: { zh: '密码', en: 'Password' } as Localizable,
  enterEmail: { zh: '输入邮箱地址', en: 'Enter your email' } as Localizable,
  enterPassword: { zh: '输入密码', en: 'Enter your password' } as Localizable,
  testAccount: { zh: '测试账号：', en: 'Test Account: ' } as Localizable,
  testAccountLogin: { zh: '测试账号登录', en: 'Test Account Login' } as Localizable,
  or: { zh: '或', en: 'or' } as Localizable,
  noAccount: { zh: '还没有账号？', en: "Don't have an account?" } as Localizable,
  signUp: { zh: '注册', en: 'Sign up' } as Localizable,
  loginFailed: { zh: '登录失败', en: 'Login failed' } as Localizable,
  testLoginFailed: { zh: '测试账号登录失败', en: 'Test login failed' } as Localizable,

  // Register page
  createAccount: { zh: '创建账号', en: 'Create Account' } as Localizable,
  creatingAccount: { zh: '创建中...', en: 'Creating account...' } as Localizable,
  fullName: { zh: '姓名', en: 'Full Name' } as Localizable,
  alreadyHaveAccount: { zh: '已有账号？', en: 'Already have an account?' } as Localizable,
  registrationFailed: { zh: '注册失败', en: 'Registration failed' } as Localizable,
  passwordHint: { zh: '至少 6 个字符', en: 'At least 6 characters' } as Localizable,

  // Import PDF feedback
  importSuccess: { zh: '导入成功：已从本系统导出的 PDF 恢复完整简历数据', en: 'Import successful: Full resume data restored from system-exported PDF' } as Localizable,
  importPartial: { zh: '导入完成：已从 PDF 文本中提取部分信息，建议核对后保存', en: 'Import complete: Extracted partial info from PDF text, please verify before saving' } as Localizable,
  importFailed: { zh: '导入失败：当前 PDF 中未检测到可识别的简历数据', en: 'Import failed: No recognizable resume data found in this PDF' } as Localizable,
  importFileError: { zh: '导入失败：文件读取异常，请确认 PDF 文件未损坏', en: 'Import failed: File read error, please check the PDF is not corrupted' } as Localizable,
  importing: { zh: '导入中...', en: 'Importing...' } as Localizable,

  // Design panel (TemplatePanel)
  designLayout: { zh: '布局', en: 'Layout' } as Localizable,
  designColors: { zh: '颜色', en: 'Colors' } as Localizable,
  designTypography: { zh: '字体', en: 'Typography' } as Localizable,
  designSectionOrder: { zh: '模块顺序', en: 'Section Order' } as Localizable,
  layoutClassic: { zh: '经典', en: 'Classic' } as Localizable,
  layoutClassicDesc: { zh: '传统单栏布局', en: 'Traditional single-column layout' } as Localizable,
  layoutModern: { zh: '现代', en: 'Modern' } as Localizable,
  layoutModernDesc: { zh: '彩色头部，整洁间距', en: 'Colored header band, clean spacing' } as Localizable,
  layoutSidebar: { zh: '侧栏', en: 'Sidebar' } as Localizable,
  layoutSidebarDesc: { zh: '双栏左侧边栏', en: 'Two-column with left sidebar' } as Localizable,
  colorPrimary: { zh: '主色', en: 'Primary' } as Localizable,
  colorSecondary: { zh: '辅色', en: 'Secondary' } as Localizable,
  colorText: { zh: '文字', en: 'Text' } as Localizable,
  colorBackground: { zh: '背景', en: 'Background' } as Localizable,
  fontHeading: { zh: '标题', en: 'Heading' } as Localizable,
  fontBody: { zh: '正文', en: 'Body' } as Localizable,

  // LanguageSwitcher
  resumeLanguage: { zh: '简历语言', en: 'Resume Language' } as Localizable,
  uiLanguage: { zh: '界面语言', en: 'UI Language' } as Localizable,
  translate: { zh: '翻译', en: 'Translate' } as Localizable,
  translating: { zh: '翻译中...', en: 'Translating...' } as Localizable,
  addLanguage: { zh: '添加语言', en: 'Add language' } as Localizable,
  switchTo: (code: string): Localizable => ({
    zh: `切换到 ${code}`,
    en: `Switch to ${code}`,
  }),
  sourceLanguage: { zh: '源语言', en: 'Source language' } as Localizable,
  glossary: { zh: '术语表（不翻译）', en: 'Glossary (locked terms)' } as Localizable,
  glossaryTitle: { zh: '术语表（不翻译的词）', en: 'Term Glossary (Do Not Translate)' } as Localizable,
  glossaryPlaceholder: { zh: '例如：Kubernetes, React, Spring Boot', en: 'e.g. Kubernetes, React, Spring Boot' } as Localizable,
  glossaryNoTerms: { zh: '暂无术语', en: 'No terms added yet' } as Localizable,
  glossaryHint: { zh: '添加到此处的专有名词将不会被翻译', en: 'Terms added here will not be translated' } as Localizable,
  add: { zh: '添加', en: 'Add' } as Localizable,
  close: { zh: '关闭', en: 'Close' } as Localizable,

  // Block form labels
  fieldFullName: { zh: '姓名', en: 'Full Name' } as Localizable,
  fieldEmail: { zh: '邮箱', en: 'Email' } as Localizable,
  fieldPhone: { zh: '电话', en: 'Phone' } as Localizable,
  fieldLocation: { zh: '地址', en: 'Location' } as Localizable,
  fieldLinkedIn: { zh: '领英', en: 'LinkedIn' } as Localizable,
  fieldWebsite: { zh: '个人网站', en: 'Website' } as Localizable,

  // Add block
  addSection: { zh: '添加模块', en: 'Add Section' } as Localizable,
  blockTextSection: { zh: '文本模块', en: 'Text Section' } as Localizable,
  blockTimeline: { zh: '时间线', en: 'Timeline' } as Localizable,
  blockSkills: { zh: '技能/标签', en: 'Skills / Tags' } as Localizable,
  blockList: { zh: '列表', en: 'List' } as Localizable,
  blockProjects: { zh: '项目', en: 'Projects' } as Localizable,
  blockCertificates: { zh: '证书', en: 'Certificates' } as Localizable,

  // Block type defaults
  blockTypeHeader: { zh: '头部', en: 'Header' } as Localizable,
  blockTypeText: { zh: '文本', en: 'Text' } as Localizable,
  blockTypeTimeline: { zh: '时间线', en: 'Timeline' } as Localizable,
  blockTypeSkills: { zh: '技能', en: 'Skills' } as Localizable,
  blockTypeList: { zh: '列表', en: 'List' } as Localizable,
  blockTypeProjects: { zh: '项目', en: 'Projects' } as Localizable,
  blockTypeCertificates: { zh: '证书', en: 'Certificates' } as Localizable,

  // Timeline form
  fieldStartDate: { zh: '开始日期', en: 'Start Date' } as Localizable,
  fieldEndDate: { zh: '结束日期', en: 'End Date' } as Localizable,
  fieldDescription: { zh: '描述', en: 'Description' } as Localizable,
  fieldCategory: { zh: '分类', en: 'Category' } as Localizable,
  addSkillPlaceholder: { zh: '添加技能（回车确认）', en: 'Add skill (press Enter)' } as Localizable,
  fieldProjectName: { zh: '项目名称', en: 'Project Name' } as Localizable,
  fieldUrl: { zh: '链接', en: 'URL' } as Localizable,
  fieldIssuer: { zh: '颁发机构', en: 'Issuer' } as Localizable,
  fieldDate: { zh: '日期', en: 'Date' } as Localizable,
  addTechPlaceholder: { zh: '添加技术（回车确认）', en: 'Add technology (press Enter)' } as Localizable,

  // Button labels in forms
  addEntry: { zh: '添加条目', en: 'Add Entry' } as Localizable,
  addCategory: { zh: '添加分类', en: 'Add Category' } as Localizable,
  addProject: { zh: '添加项目', en: 'Add Project' } as Localizable,
  addCertificate: { zh: '添加证书', en: 'Add Certificate' } as Localizable,

  // Placeholders
  placeholderYourName: { zh: '您的姓名', en: 'Your Name' } as Localizable,
  placeholderTextContent: { zh: '请输入文本内容...', en: 'Enter text content...' } as Localizable,

  // Untitled resume
  untitledResume: { zh: '未命名简历', en: 'Untitled Resume' } as Localizable,

  // Timeline variant labels
  fieldPosition: { zh: '职位', en: 'Position' } as Localizable,
  fieldCompany: { zh: '公司', en: 'Company' } as Localizable,
  fieldTitle: { zh: '标题', en: 'Title' } as Localizable,
  fieldOrganization: { zh: '机构', en: 'Organization' } as Localizable,
  fieldDegree: { zh: '学位/专业', en: 'Degree / Field' } as Localizable,
  fieldInstitution: { zh: '学校', en: 'Institution' } as Localizable,
  fieldGpa: { zh: 'GPA', en: 'GPA' } as Localizable,

  // Section headings
  sectionExperience: { zh: '工作经历', en: 'Experience' } as Localizable,
  sectionEducation: { zh: '教育经历', en: 'Education' } as Localizable,

  // Default placeholders in preview
  defaultTitle: { zh: '标题', en: 'Title' } as Localizable,
  defaultOrganization: { zh: '机构', en: 'Organization' } as Localizable,
  presentDate: { zh: '至今', en: 'Present' } as Localizable,

  // Export / Import
  exporting: { zh: '导出中...', en: 'Exporting...' } as Localizable,
};
