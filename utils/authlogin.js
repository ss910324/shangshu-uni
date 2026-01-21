const app = getApp()
export function authlogin(callback, params) {
	let authlogin = 0
	if (params && params.authlogin) authlogin = params.authlogin
	const share_mid = params && params.share_mid ? params.share_mid : 0
	const share_type = params && params.share_type ? params.share_type : 0
	// 使用 uni.login 以适配多端；并确保失败也回调
	try {
		uni.login({
			provider: 'weixin',
			success(res1) {
				const code = res1?.code
				if (!code) {
					typeof callback === 'function' && callback({ code: 500, message: '获取登录 code 失败', raw: res1 })
					return
				}
				try {
					app.post('/api/mini/login', { code, authlogin, share_mid, share_type }, function (res) {
						typeof callback === 'function' && callback(res)
					})
				} catch (e) {
					typeof callback === 'function' && callback({ code: 500, message: '登录请求异常', error: e })
				}
			},
			fail(err) {
				typeof callback === 'function' && callback({ code: 500, message: 'uni.login 调用失败', error: err })
			}
		})
	} catch (e) {
		// 极端情况下 uni 不可用或环境不支持
		typeof callback === 'function' && callback({ code: 500, message: '登录环境不支持或未初始化', error: e })
	}
}
