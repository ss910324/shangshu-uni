const envBase = typeof process !== 'undefined' && process.env && process.env.VUE_APP_BASE_API ? process.env.VUE_APP_BASE_API : ''
// 应用全局配置
export const config = {
	baseURL: envBase || 'https://plat-api.gdshangshu.net', //通用
	// 应用信息
	appInfo: {
		// 应用名称
		name: "商数"
	},
	gzhConfig: {
		// appId: 'wx2d1724cbc437cf57',
		appId: 'wx6d04886cc96f1420',
	},
	header: {
		isToken: true,
	},
	appKey: 'shangshu',
}
// 兼容 default 导出
export default config

