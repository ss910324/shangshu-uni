<template>
	<view class="container">
		<!-- 移除弹层手机号组件；根据 needPhoneAuth / needAvatarAuth 动态渲染按钮 -->
		<!-- 精简版登录，只保留账号密码与微信授权 -->
		<view v-if="simpleLoginOnly && !h5OauthProcessing" style="width:100%;height: 100%;">
			<view class="bg_div1"
				:style="loginset_data.background_Type == 'color' ? 'background:' + loginset_data.background_Color : 'background:url(' + loginset_data.background_Image + ') no-repeat center;background-size:100% 100%'">
				<view style="overflow: hidden; margin: 0 auto;">
					<view class="title1"
						:style="'color:' + loginset_data.titleColor + ';text-align: ' + loginset_data.titleAlign">
						{{ loginset_data.title_Content || '账号登录' }}
					</view>
					<view class="subhead1" v-if="loginset_data.subhead"
						:style="'color:' + loginset_data.agreementTextColor + ';text-align: ' + loginset_data.titletype">
						{{ loginset_data.agreementPromptText }}
					</view>
					<view class="logo-image">
						<img :src="loginset_data.logo" alt="" />
					</view>
				</view>
				<view class="content_div1">
					<form @submit="formSubmit" v-if="loginset_data.login_Type != 'authorize'">
						<view class="card_div1" :style="'background:' + loginset_data.cardcolor">
							<view class="tel1">
								<input type="text" name="phone" v-model="phone" class="input_val" placeholder="请输入手机号码"
									placeholder-style="color:#CACACA;line-height: 100rpx;" />
							</view>
							<view class="tel1">
								<input type="text" name="password" v-model="password" :password="true"
									placeholder="请输入密码" placeholder-style="color:#CACACA;line-height: 100rpx;"
									class="input_val" />
							</view>
						</view>
					</form>
					<!-- 登录按钮 -->
					<view class="xycss1">
						<checkbox-group @change="isagreeChange" style="display: inline-block;position: relative;">
							<checkbox style="transform: scale(0.6)" value="1" :checked="isagree" />
							<text :style="'color:' + loginset_data.agreement_Prompt_Color">{{
								loginset_data.agreement_Prompt_Text ||
								'我已阅读并同意' }}</text>
						</checkbox-group>
						<text @tap="showxieyiFun" :style="'color:' + loginset_data.agreement_Text_Color">{{ xyname
							||
							'用户协议' }}</text>和
						<text @tap="showxieyiFun2" :style="'color:' + loginset_data.agreement_Text_Color">{{
							xyname2 || '隐私协议'
							}}</text>
					</view>
					<block v-if="loginset_data.login_Type != 'authorize'">
						<button class="btn1"
							:style="'background:' + loginset_data.login_Button_Color + ';color: ' + loginset_data.login_Button_Text_Color"
							form-type="submit" @tap="formSubmit">登录</button>
					</block>

					<!-- 授权按钮区：优先手机号，其次头像，否则显示微信登录 -->
					<!-- #ifdef MP-WEIXIN -->
					<view v-if="loginset_data.login_Type == 'authorize'" class="btn-area">
						<block v-if="needPhoneAuth">
							<button @getphonenumber="onGetPhoneNumber" open-type="getPhoneNumber" class="btn1"
								:style="'background: ' + loginset_data.login_Button_Color + ';' + 'color:' + loginset_data.login_Button_Text_Color">{{
									loginset_data.authorize_Button_Text }}</button>
						</block>
						<block v-else>
							<button @tap="weixinlogin" class="btn1"
								:style="'background: ' + loginset_data.login_Button_Color + ';' + 'color:' + loginset_data.login_Button_Text_Color">微信授权登录</button>
						</block>

					</view>
					<!-- #endif -->

					<!-- 非微信小程序平台（H5等）显示单一微信授权按钮 -->
					<!-- #ifndef MP-WEIXIN -->
					<view v-if="loginset_data.login_Type == 'authorize'" class="btn-area">
						<button @tap="h5login" class="btn1"
							:style="'background: ' + loginset_data.login_Button_Color + ';' + 'color:' + loginset_data.login_Button_Text_Color">微信授权登录</button>
					</view>
					<!-- #endif -->
				</view>
				<view class="no-login" @tap="closeLogin">暂不登录</view>

			</view>

		</view>
		<view v-if="showxieyi" class="xieyibox">
			<view class="xieyibox-content">
				<scroll-view scroll-y style="height: 100%;" @scrolltolower='xieyiTolower' class="myElement2">
					<!-- <parse :content="xycontent"></parse> -->
					<rich-text :nodes="xycontent"></rich-text>
					<view style="width: 100%;height:1px;" class="myElement"></view>
				</scroll-view>
				<view class="xieyibut-view flex-y-center">
					<view class="but-class" style="background:#A9A9A9" @tap="closeXieyi">不同意并退出</view>
					<view class="but-class"
						:style="{ background: reading_completed ? 'linear-gradient(90deg,' + themeColor + ' 0%,rgba(' + themeColorRgb + ',0.8) 100%)' : '#A9A9A9' }"
						@tap="hidexieyi">已阅读并同意</view>
				</view>
			</view>
		</view>
		<view v-if="showxieyi2" class="xieyibox">
			<view class="xieyibox-content">
				<view style="overflow:scroll;height:100%;">
					<rich-text :nodes="xycontent2"></rich-text>
				</view>
				<view class="xieyibut-view flex-y-center">
					<view class="but-class" style="background:#A9A9A9" @tap="closeXieyi">不同意并退出</view>
					<view class="but-class"
						:style="{ background: 'linear-gradient(90deg,' + themeColor + ' 0%,rgba(' + themeColorRgb + ',0.8) 100%)' }"
						@tap="hidexieyi2">已阅读并同意</view>
				</view>
			</view>

			<!-- 绑定手机号弹窗（H5 授权回调后使用） -->
			<view v-if="showBindPhoneModal" class="xieyibox">
				<view class="xieyibox-content">
					<view style="padding: 20px;">
						<view style="font-size:28rpx;margin-bottom:10rpx;color:#333">绑定手机号</view>
						<view style="margin-top:10rpx;">
							<input type="text" class="input_val" placeholder="请输入手机号" :value="bindPhone"
								@input="bindPhoneChange" />
						</view>
						<view style="display:flex;justify-content:space-between;margin-top:20rpx;">
							<view class="but-class" style="background:#A9A9A9;padding:10px 20px;border-radius:6px;"
								@tap="closeBindPhoneModal">取消</view>
							<view class="but-class" :style="{ background: themeColor }" @tap="submitBindPhone">绑定并登录
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>

		<loading v-if="loading"></loading>
		<!-- <popmessage ref="popmessage"></popmessage>
		<wxxieyi></wxxieyi> -->
	</view>
</template>

<script>
import { authlogin } from '../../utils/authlogin'
import { setToken } from '../../utils/auth.js'
import { getMemberPage, getDecorateApi } from '@/api/member'
import { config } from '@/config.js';
var app = getApp();

export default {
	data() {
		// H5 微信回调时（带 code）会很快跳转，如果先渲染登录页会产生“闪一下账号登录”的观感
		let initialH5Processing = false
		// #ifdef H5
		try {
			if (typeof window !== 'undefined' && /(^|[?&])code=/.test(window.location.search || '')) {
				initialH5Processing = true
			}
		} catch (e) {}
		// #endif

		return {
			opt: {},
			loading: initialH5Processing,
			isload: true,
			pre_url: app.globalData.pre_url,
			logintype: 0, //1注册登录，2手机验证码登录，3授权登录，4绑定手机号，5设置头像昵称，6输入邀请码

			xystatus: 0,
			xyagree_type: 0,
			showBindPhoneModal: false,
			bindPhone: '',
			xyname: '',
			xycontent: '',
			xyname2: '',
			xycontent2: '',
			showxieyi: false,
			showxieyi2: false,
			isagree: false,
			tel: '',
			frompage: '/pages/index/index',
			wxloginclick: false,
			yqcode: '', //邀请码
			tmplids: [],
			loginset_data: {
				bgtype: 1,
				bgcolor: '#ffffff',
				bgimg: '',
				title: '账号登录',
				titlecolor: '#111111',
				titletype: 'left',
				subhead: '',
				subheadcolor: '#666666',
				cardcolor: '#ffffff',
				btntype: 1,
				btnwordcolor: '#ffffff',
				btncolor: '#E02E24',
				xytipword: '我已阅读并同意',
				xytipcolor: '#969799',
				xycolor: '#E02E24',
				login_Type: 'pwd' // all 综合登录 authorize 授权登录  pwd 账号密码登录
			},
			themeColor: '#E02E24',
			themeColorRgb: '224,46,36',
			reading_completed: false,
			wxtelloginclick: false,
			openid: '',
			userInfo: {},
			simpleLoginOnly: true,
			needPhoneAuth: false,
			h5OauthProcessing: initialH5Processing,
			loginCode: '',
			phone: '',
			password: '',
		};
	},

	onLoad: function (opt) {
		// #ifdef H5
		if (this.showBindPhoneModal) return;
		const params = new URLSearchParams(window.location.search);
		const code = params.get('code');
		const state = params.get('state');
		const merchant_id=uni.getStorageSync('MERCHANT_ID')||'';
		console.log('收到微信回调 code=', code, ' state=', state);

		if (code) {
			// 防止 H5 场景重复执行（例如页面被重复挂载/路由重复进入）
			// 注意：data() 里会因 URL 含 code 预置 h5OauthProcessing=true（用于首屏隐藏登录 UI），
			// 这里不能直接 return，否则首轮回调不会被处理，页面会一直处于隐藏状态。
			if (this.h5OauthProcessing && this.loginCode && this.loginCode === String(code)) return
			const handledCode = (typeof sessionStorage !== 'undefined') ? sessionStorage.getItem('H5_OAUTH_HANDLED_CODE') : ''
			if (handledCode && handledCode === String(code)) {
				// 已处理过该 code，直接清理 URL，避免死循环
				try {
					const cleanHash = (window.location.hash || '').split('?')[0]
					window.history.replaceState(null, '', window.location.pathname + cleanHash)
				} catch (e) {}
				// 若本地已有登录态，直接跳走，避免停留在登录页
				try {
					const info = uni.getStorageSync('user_info') || {}
					const unionid = info.unionid || info.official_unionid || ''
					if (unionid && merchant_id) {
						uni.navigateTo({
							url: '/maidan/pay?merchant_id=' + merchant_id,
							fail: () => {
								this.h5OauthProcessing = false
								this.loading = false
								this.fetchMemberPage()
							}
						})
						return
					}
					if (info && (info.id || unionid)) {
						uni.switchTab({
							url: '/pages/index/index',
							fail: () => {
								this.h5OauthProcessing = false
								this.loading = false
								this.fetchMemberPage()
							}
						})
						return
					}
				} catch (e) {}
				// 无登录态：恢复正常登录页
				this.h5OauthProcessing = false
				this.loading = false
				this.fetchMemberPage()
				return
			}
			this.h5OauthProcessing = true
			this.loading = true
			this.loginCode = String(code)

			// 可选：校验 state 防止 CSRF
			console.log('收到微信回调 code=', code, ' state=', state);
			// 先清理 URL（避免用户刷新/重复进入再次触发）
			try {
				const cleanHash = (window.location.hash || '').split('?')[0]
				window.history.replaceState(null, '', window.location.pathname + cleanHash)
			} catch (e) {}

			// 调后端换取 session/token。替换为你后端实际接口：
			app.post('/api/official/callback', { code:code,merchant_id:merchant_id }, (res) => {
				if (res.code === 200) {
					// 处理登录成功逻辑（保存 token、跳转等）
					// 例如 setToken(res.data.token) 或 uni.setStorageSync('user_info', res.data.user)
					console.log('登录成功', res);
					// 清理 URL（避免刷新再次处理）
					if (res.data.token) {
						setToken(res.data.token)
					}
					this.openid = res.data.member?.official_openid || this.openid
					// 如果后端返回的 member 中没有手机号，提示用户绑定手机号
					const mobile = res.data.member?.phone || res.data.member?.mobile || ''
					this.userInfo = res.member || res.data?.member || {}
					const unionid=res.data.member?.unionid
					uni.setStorageSync('user_info', this.userInfo);
					try {
						if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('H5_OAUTH_HANDLED_CODE', String(code))
					} catch (e) {}
					if(unionid&&merchant_id){
						uni.navigateTo({
							url: '/maidan/pay?merchant_id='+merchant_id,
							fail: () => {
								this.h5OauthProcessing = false
								this.loading = false
								this.fetchMemberPage()
							}
						});
						return;
					}
					if(unionid&&!merchant_id){
						uni.switchTab({
							url: '/pages/index/index',
							fail: () => {
								this.h5OauthProcessing = false
								this.loading = false
								this.fetchMemberPage()
							}
						});
						return
					}
					if (!mobile&&!unionid) {
						uni.navigateTo({
							url: '/pages/index/bindPhone?openid=' + this.openid,
							fail: () => {
								this.h5OauthProcessing = false
								this.loading = false
								this.fetchMemberPage()
							}
						});
						return
					} else {
						uni.switchTab({
							url: '/pages/index/index',
							fail: () => {
								this.h5OauthProcessing = false
								this.loading = false
								this.fetchMemberPage()
							}
						});
					}
				} else {
					uni.showToast({ title: res.message || '登录失败', icon: 'none' });
					this.h5OauthProcessing = false
					this.loading = false
					// 登录失败才需要展示登录页装修配置
					this.fetchMemberPage()
				}
			});
			return
		}
		// #endif

		// 非 H5 OAuth 回调场景：正常加载登录页配置
		this.fetchMemberPage()
	},
	onShow: function () {
		if (app.globalData.platform == 'wx' && app.globalData.hide_home_button == 1) {
			uni.hideHomeButton();
		}
	},
	onPullDownRefresh: function () {
	},
	methods: {
		getHeight() {
			let that = this;
			setTimeout(() => {
				let ceshixian = '';
				let heziheight = '';
				uni.createSelectorQuery().select('.myElement').boundingClientRect(rect => {
					ceshixian = rect.top;
				}).exec()
				uni.createSelectorQuery().select('.myElement2').boundingClientRect(rect => {
					heziheight = rect.height;
					ceshixian = ceshixian - rect.top;
					if (Number(ceshixian) <= Number(heziheight)) {
						that.reading_completed = true;
					}
				}).exec()
			}, 800)
		},

		// 判断当前 H5 是否在微信浏览器内
		isWeixinBrowser() {
			try {
				if (typeof navigator === 'undefined') return false;
				return /MicroMessenger/i.test(navigator.userAgent || '');
			} catch (e) {
				return false;
			}
		},
		xieyiTolower() {
			this.reading_completed = true;
		},
		formSubmit: function (e) {
			var that = this;
			// 强制采用账号密码登录模式
			that.logintype = 1;
			if (that.phone == '') {
				app.alert('请输入手机号');
				return;
			}
			if (!app.isPhone(that.phone)) {
				return app.alert("请输入正确的手机号");
			}
			if (!that.password) {
				app.alert('请输入密码');
				return;
			}
			if (that.xystatus == 1 && !that.isagree) {
				app.error('请先阅读并同意用户注册协议');
				return false;
			}

			uni.showLoading({
				title: '提交中',
			});
			app.post('/api/mini/phoneLogin', {
				phone: that.phone,
				password: that.password,
			}, function (res) {
				uni.showLoading(false);
				if (res.code == 200) {
					app.success(res.message);
					// 提取并缓存 token
					const token = res.token || res.data?.token || res.access_token || res.data?.access_token || res.Authorization || res.data?.Authorization
					if (token) {
						setToken(token)
					}
					// 保存用户信息并检测手机号
					that.userInfo = res.user || res.data?.member || {}
					setTimeout(function () {
						uni.switchTab({
							url: '/pages/index/index'
						});
					}, 600);
				} else {
					app.error(res.message);
				}
			});
		},
		buildWechatSilentAuthUrl({ appId, redirectUri, state = '', extraParams = {} }) {
			// redirectUri 必须完整并被微信后台白名单收录
			const encodedRedirect = encodeURIComponent(redirectUri);
			const scope = 'snsapi_userinfo'; // 手动授权，可获取用户信息
			const params = new URLSearchParams({ appid: appId, redirect_uri: encodedRedirect, response_type: 'code', scope, state });
			// 注意：微信规范的授权链接结构如下，appid 与 redirect 等填写在 query 中（这里我们返回完整 url）
			// 也可以包含 #wechat_redirect 末尾
			return `https://open.weixin.qq.com/connect/oauth2/authorize?appid=${appId}&redirect_uri=${encodedRedirect}&response_type=code&scope=${scope}&state=${state}#wechat_redirect`;
		},
		h5login() {
			const that = this;
			// #ifdef H5
			if (this.isWeixinBrowser()) {
				if (that.xystatus == 1 && !that.isagree) {
					app.error('请先阅读并同意用户注册协议');
					return false;
				}
				// 生产环境
				const authUrl = this.buildWechatSilentAuthUrl({
					appId: 'wxd49b50f081b5a862',
					redirectUri: 'https://plat.gdshangshu.net/h5/#/pages/index/login', // 必须在公众号后台配置过
					state: 'STATE'
				});
				window.location.href = authUrl;
				return
			} else {
				uni.showToast({ title: '请在微信浏览器中打开以使用微信授权登录', icon: 'none' });
				return
			}
			// #endif
		},

		// 微信静默授权，缺手机号或头像时逐步补齐
		weixinlogin: function () {
			var that = this;
			// 登录前校验用户协议
			if (!that.isagree) {
				app.error('请先阅读并同意用户注册协议');
				return false;
			}

			uni.showLoading({
				title: '授权中',
			});

			that.wxloginclick = false;
			authlogin(function (res) {
				uni.hideLoading();
				if (res.code == 200) {
					app.success(res.message || '登录成功');
					// 统一提取 token
					const token = res.token || res.data?.token || res.access_token || res.data?.access_token || res.Authorization || res.data?.Authorization
					if (token) {
						setToken(token)
					}
					// 微信授权后可能返回用户信息
					that.userInfo = res.member || res.data?.member || {}
					const phone = that.userInfo.mobile || that.userInfo.phone || ''
					uni.setStorageSync('user_info', that.userInfo);
					if (!phone) {
						that.needPhoneAuth = true
						uni.showToast({ title: '请授权手机号以完成登录', icon: 'none' })
						return
					}
					setTimeout(function () {
						uni.switchTab({
							url: that.frompage
						});
					}, 600);
				} else {
					app.error(res.message || '授权登录失败');
				}
			}, {
				frompage: that.frompage, yqcode: that.yqcode, share_mid: uni.getStorageSync('share_mid') || '',
				share_type: uni.getStorageSync('share_type') || 0
			});
		},

		// 获取手机号（微信）
		onGetPhoneNumber(e) {
			const that = this;
			if (!this.needPhoneAuth) return
			const detail = e.detail || {}
			if (detail.errmessage && detail.errmessage.indexOf('fail') !== -1) {
				uni.showToast({ title: '授权失败', icon: 'none' })
				return
			}
			const { encryptedData, iv } = detail
			if (!encryptedData || !iv) {
				uni.showToast({ title: '未获取到手机号数据', icon: 'none' })
				return
			}
			uni.showLoading({ title: '绑定中' })
			app.post('/api/mini/phoneAuthorize', { phone_encrypted_data: encryptedData, phone_iv: iv, member_id: this.userInfo.id }, (res) => {
				uni.hideLoading()
				if (res.code === 200) {
					const data = res.data || {}
					const phone = data.phone || data.mobile || data.user?.mobile
					that.userInfo = res.member || res.data?.member || {}
					uni.setStorageSync('user_info', that.userInfo);
					if (phone) { this.userInfo.mobile = phone }
					this.needPhoneAuth = false
					uni.showToast({ title: '绑定成功', icon: 'none' })
					setTimeout(() => { uni.switchTab({ url: this.frompage }) }, 500)
				} else {
					uni.showToast({ title: res.message || '绑定失败', icon: 'none' })
				}
			})
		},

		promptRead() {
			if (this.xyagree_type) app.error('请滑动到底部，阅读完协议！');
			this.showxieyi = true;
			this.$nextTick(() => {
				this.getHeight()
			})
		},
		isagreeChange: function (e) {
			var val = e.detail.value;
			if (val.length > 0) {
				this.isagree = true;
			} else {
				this.isagree = false;
			}
			console.log(this.isagree);
		},
		showxieyiFun: function () {
			this.showxieyi = true;
			this.$nextTick(() => {
				this.getHeight()
				this.agreement()
			})
		},
		// 不同意协议
		closeXieyi() {
			this.showxieyi = false;
			this.showxieyi2 = false;
			this.isagree = false;
		},
		hidexieyi: function () {
			if (!this.reading_completed) return app.error('请滑动到底部，阅读完协议！')
			this.showxieyi = false;
			this.isagree = true;
			if (this.wxloginclick) {
				this.weixinlogin();
			}
		},
		showxieyiFun2: function () {
			this.showxieyi2 = true;
			this.agreement()
		},
		hidexieyi2: function () {
			this.showxieyi2 = false;
			this.isagree = true;
			if (this.wxloginclick) {
				this.weixinlogin();
			}
		},
		telinput: function (e) {
			this.tel = e.detail.value
		},
		bindPhoneChange: function (e) {
			this.bindPhone = e.detail.value || ''
		},
		closeBindPhoneModal() {
			this.showBindPhoneModal = false;
			this.bindPhone = '';
		},
		submitBindPhone() {
			const that = this;
			if (!that.bindPhone) return app.error('请输入手机号');
			if (!app.isPhone(that.bindPhone)) return app.error('请输入正确的手机号');
			if (!that.openid) return app.error('未获取到 openid，请重试授权');
			uni.showLoading({ title: '绑定中' });
			app.post('/api/official/bind_mobile', { openid: that.openid, mobile: that.bindPhone }, (res) => {
				uni.hideLoading();
				if (res && (res.code === 200 || res.status === 1)) {
					app.success(res.message || '绑定成功');
					if (res.data?.token) setToken(res.data.token);
					if (res.data?.member) uni.setStorageSync('user_info', res.data.member);
					that.showBindPhoneModal = false;
					setTimeout(() => { uni.switchTab({ url: that.frompage }); }, 500);
				} else {
					uni.showToast({ title: res.message || '绑定失败', icon: 'none' });
				}
			});
		},
		async fetchMemberPage() {
			this.isLoading = true
			try {
				let params = { id: 23 }
				const res = await getMemberPage(params)
				this.loginset_data = res?.data?.content
				console.log(this.loginset_data, 'pwd');

			} catch (error) {
				console.error('获取会员页面数据失败', error)
				uni.showToast({
					title: '页面数据加载失败',
					icon: 'none'
				})
			} finally {
				this.isLoading = false
			}
		},
		//微信协议
		// /api/mini/agreement
		agreement() {
			var that = this;
			uni.showLoading({
				title: '加载中',
			});
			app.get('/api/mini/agreement', {}, function (res) {
				uni.hideLoading();
				if (res.code == 200) {
					that.xyname = res.data.title || '用户协议';
					that.xycontent = res.data.member_agreement || '';
					that.xycontent2 = res.data.policy_agreement || '';
					console.log(that.xycontent, '协议');

					that.showxieyi = true;
				} else {
					app.error(res.message);
				}
			});
		},
		closeLogin() {
			uni.switchTab({
				url: '/pages/index/index'
			});
		},
	}

}
</script>

<style scoped lang="scss">
page {
	background: #ffffff;
	width: 100%;
	height: 100vh;
}

.container {
	width: 100%;
	height: 100vh;
}

.text-center {
	text-align: center;
}

.title {
	margin: 70rpx 50rpx 50rpx 40rpx;
	height: 60rpx;
	line-height: 60rpx;
	font-size: 48rpx;
	font-weight: bold;
	color: #000000;
}

.logo-image {
	width: 200rpx;
	height: 200rpx;
	margin: 40rpx auto;
	border-radius: 16rpx;

	>img {
		width: 100%;
		height: 100%;
		border-radius: 16rpx;
	}
}

.loginform {
	width: 100%;
	padding: 0 50rpx;
	border-radius: 5px;
}

.loginform .form-item {
	display: flex;
	align-items: center;
	width: 100%;
	border-bottom: 1px #ededed solid;
	height: 88rpx;
	line-height: 88rpx;
	border-bottom: 1px solid #F0F3F6;
	margin-top: 20rpx;
	background: #fff;
	border-radius: 8rpx;
	padding: 0 20rpx;
}

.loginform .form-item .img {
	width: 44rpx;
	height: 44rpx;
	margin-right: 30rpx
}

.loginform .form-item .input {
	flex: 1;
	color: #000;
	background: none;
}

.loginform .form-item .code {
	font-size: 30rpx
}

.xieyi-item {
	display: flex;
	align-items: center;
	margin-top: 30rpx
}

.xieyi-item {
	font-size: 24rpx;
	color: #B2B5BE
}

.xieyi-item .checkbox {
	transform: scale(0.6);
}

.authlogin {
	display: flex;
	flex-direction: column;
	align-items: center
}

.authlogin-logo {
	width: 180rpx;
	height: 180rpx;
	margin-top: 120rpx
}

.authlogin-name {
	color: #999999;
	font-size: 30rpx;
	margin-top: 60rpx;
}

.authlogin-btn {
	width: 580rpx;
	height: 96rpx;
	line-height: 96rpx;
	background: #51B1F5;
	border-radius: 48rpx;
	color: #fff;
	margin-top: 100rpx
}

.authlogin-btn2 {
	width: 580rpx;
	height: 96rpx;
	line-height: 96rpx;
	background: #EEEEEE;
	border-radius: 48rpx;
	color: #A9A9A9;
	margin-top: 20rpx
}

.ioslogin-btn {
	width: 580rpx;
	height: 96rpx;
	line-height: 96rpx;
	background: #fff;
	border-radius: 48rpx;
	color: #fff;
	border: 1px solid #555;
	color: #333;
	font-weight: bold;
	margin-top: 30rpx;
	font-size: 30rpx;
	display: flex;
	justify-content: center;
	align-items: center
}

.ioslogin-btn image {
	width: 26rpx;
	height: 26rpx;
	margin-right: 16rpx;
}

.googlelogin-btn {
	width: 580rpx;
	height: 96rpx;
	line-height: 96rpx;
	background: #fff;
	border-radius: 48rpx;
	color: #fff;
	border: 1px solid #555;
	color: #333;
	font-weight: bold;
	margin-top: 30rpx;
	font-size: 30rpx;
	display: flex;
	justify-content: center;
	align-items: center
}

.googlelogin-btn2 {
	margin-top: 30rpx;
	display: flex;
	justify-content: center;
	align-items: center
}

.xieyibox {
	width: 100%;
	height: 100%;
	position: fixed;
	top: 0;
	left: 0;
	z-index: 99;
	background: rgba(0, 0, 0, 0.7)
}

.xieyibox-content {
	width: 90%;
	margin: 0 auto;
	/*  #ifdef  MP-TOUTIAO */
	height: 60%;
	/*  #endif  */
	/*  #ifndef  MP-TOUTIAO */
	height: 80%;
	/*  #endif  */
	margin-top: 20%;
	background: #fff;
	color: #333;
	padding: 5px 10px 50px 10px;
	position: relative;
	border-radius: 2px;
}

.xieyibox-content .xieyibut-view {
	height: 60rpx;
	position: absolute;
	z-index: 9999;
	bottom: 10px;
	left: 0;
	right: 0;
	margin: 0 auto;
	justify-content: space-around;
}

.xieyibox-content .xieyibut-view .but-class {
	text-align: center;
	width: auto;
	height: 60rpx;
	line-height: 60rpx;
	color: #fff;
	border-radius: 8rpx;
	padding: 0rpx 25rpx;
}

.bg_div1 {
	width: 100%;
	min-height: 100%;
	overflow: hidden;
	padding: 0 80rpx;
}

.content_div1 {
	margin: 0 auto;
	margin-bottom: 60rpx;
}

.title1 {
	opacity: 1;
	font-size: 50rpx;
	font-weight: bold;
	line-height: 90rpx;
	text-align: center;
	margin-top: 280rpx;
}

.subhead1 {
	font-size: 28rpx;
	font-weight: 500;
	line-height: 40rpx;
}

.card_div1 {
	width: 100%;
	box-sizing: border-box;
	padding: 40rpx;
	border-radius: 24rpx;
	/* 		margin-top: 40rpx; */
}

.tel1 {
	height: 100rpx;
	border-radius: 100rpx;
	line-height: 100rpx;
	background-color: #F5F7FA;
	padding: 0 40rpx;
	margin: 20rpx 0;
	margin-top: 30rpx;
}

.code1 {
	height: 100rpx;
	font-size: 24rpx;
	line-height: 100rpx;
	float: right;
}

.btn1 {
	width: 100%;
	height: 90rpx;
	border-radius: 100rpx;
	line-height: 90rpx;
	margin: 20rpx auto;
	text-align: center;
	font-weight: bold;
	color: #A9A9A9;
	font-size: 30rpx
}

.btn_kj {
	width: 100%;
	height: 90rpx;
	font-size: 30rpx;
	border-radius: 100rpx;
	line-height: 90rpx;
	margin: 20rpx 0;
	text-align: center;
	font-weight: bold;
	background: ffe6ea;
	color: rgb(230 28 44);
	background: rgb(251 214 217);
}

.other_line {
	width: 146rpx;
	height: 2rpx;
	background: #D8D8D8;
	margin-top: 20rpx;
}

.logo2 {
	width: 200rpx;
	height: 200rpx;
	margin: 0 auto;
	margin-top: 100rpx;
	margin-bottom: 40rpx;
	border-radius: 12rpx;
	overflow: hidden;
}

.inputcode {
	width: 300rpx;
	height: 100rpx;
	line-height: 100rpx;
	display: inline-block;
	background: none;
}

.input_val {
	width: 100%;
	height: 100rpx;
	line-height: 100rpx;
	background: none;
}

.xycss1 {
	line-height: 60rpx;
	font-size: 24rpx;
	overflow: hidden;
}

.no-login {
	text-align: center;
	font-size: 28rpx;
	color: #999999;
}
</style>