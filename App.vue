<script>
	import request from "@/utils/request";
	import {
		goto,
		alert,
		confirm,
		success,
		error,
		showLoading
	} from "@/utils/utils";
	export default {
		onLaunch: function() {
			console.log('App Launch')
			// 应用启动时缓存地理位置（5分钟内已有缓存则跳过）
			this.getAndCacheLocation()
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		},
		onError(err) {
			// 在 AppService 控制台会输出更详细信息
			console.error('App onError:', err)
		},
		methods: {
			//全局实名认证检查方法
			checkRealNameAuth() {
				var app = this;
				app.get('ApiMy/getRealnameSet', {}, function(res) {
					if (res.userinfo) {
						// 存储到全局和本地
						app.globalData.realAuthInfo = res.userinfo;
					}
				});
			},
			isPhone: function(param, type = 1) {
				if (this.globalData.tel_foreign) {
					// 适用于国外手机号的通用的正则表达式
					var reg = /^\+?[0-9\s\-]{7,15}$/;
					return reg.test(param);
				}
				var regs = {
					1: /^(86|(\+86))?1[3-9]\d{9}$/, //手机号
					2: /^(\d{3,4}-)?\d{7,8}$/, //座机
					3: /^400[16789]?-?\d{3}-?\d{4}$/ //400电话
				};
				var regExp = regs[type];
				return regExp.test(param);
			},
			isIdCard: function(param) {
				var regExp =
					/^(^[1-9]\d{7}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}$)|(^[1-9]\d{5}[1-9]\d{3}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])((\d{4})|\d{3}[Xx])$)$/;
				return regExp.test(param);
			},
			// 获取并缓存当前位置，缓存键 user_location
			getAndCacheLocation() {
				try {
					const cached = uni.getStorageSync('user_location')
					if (cached && cached.timestamp && (Date.now() - cached.timestamp) < 5 * 60 * 1000) {
						return
					}
				} catch (e) {}

				const doGet = () => {
					uni.getLocation({
						type: 'gcj02',
						isHighAccuracy: true,
						highAccuracyExpireTime: 3000,
						success: (res) => {
							const loc = {
								latitude: res.latitude,
								longitude: res.longitude,
								speed: res.speed,
								accuracy: res.accuracy,
								timestamp: Date.now()
							}
							try {
								uni.setStorageSync('user_location', loc)
							} catch (e) {}
						},
						fail: (err) => {
							console.warn('getLocation fail', err)
							try {
								uni.setStorageSync('user_location', {
									error: true,
									message: err.errmessage || 'loc_fail',
									timestamp: Date.now()
								})
							} catch (e) {}
						}
					})
				}

				// // 检查授权状态
				// #ifdef MP-WEIXIN
				uni.getSetting({
					success: (setting) => {
						if (setting.authSetting && setting.authSetting['scope.userLocation']) {
							doGet()
						} else {
							uni.authorize({
								scope: 'scope.userLocation',
								success: () => doGet(),
								fail: () => {
									// 用户拒绝，写入拒绝标记
									try {
										uni.setStorageSync('user_location', {
											denied: true,
											timestamp: Date.now()
										})
									} catch (e) {}
								}
							})
						}
					},
					fail: () => doGet() // 极端场景直接尝试
				})
				// #endif
			},
			post: function(url, data, callback) {
				request({
					url: url,
					method: 'post',
					data,
				}).then(res => {
					typeof callback == "function" && callback(res);
				}).catch(err => {
					typeof callback == "function" && callback(err);
				});
			},
			get: function(url, params, callback) {
				request({
					url: url,
					method: 'get',
					params
				}).then(res => {
					typeof callback == "function" && callback(res);
				}).catch(err => {
					typeof callback == "function" && callback(err);
				});
			},
			goto: function(tourl, opentype) {
				goto(tourl, opentype);
			},
			alert: function(message, callback) {
				alert(message, callback);
			},
			confirm: function(message, callback) {
				confirm(message, callback);
			},
			success: function(message, callback) {
				success(message, callback);
			},
			error: function(message, callback) {
				error(message, callback);
			},
			showLoading: function(message) {
				showLoading(message);
			},
			getLocation: async function(callback1, callback2) {
				console.log('====================',this.globalData);
				var that = this;
				//#ifdef H5
				var jweixin = require('jweixin-module');
				jweixin.ready(function() {
					jweixin.getLocation({
						type: 'gcj02',
						success: function(res) {
							console.log('res====================',res);
							that.setCache('getLocationCatch', res);
							typeof callback1 == 'function' && callback1(res);
						},
						fail: function(res) {
							var locationCatch = that.getCache('getLocationCatch');
							if (locationCatch) {
								typeof callback1 == 'function' && callback1(locationCatch);
							} else {
								typeof callback2 == 'function' && callback2(res);
							}
						}
					});
				});
				//#endif
				//#ifdef MP-ALIPAY
				uni.getLocation({
					success: function(res) {
						that.setCache('getLocationCatch', res);
						typeof callback1 == 'function' && callback1(res);
					},
					fail: function(res) {
						var locationCatch = that.getCache('getLocationCatch');
						if (locationCatch) {
							typeof callback1 == 'function' && callback1(locationCatch);
						} else {
							typeof callback2 == 'function' && callback2(res);
						}
						if (res.extErrorCode == 2001 || res.extErrorCode == 2002 || res.extErrorCode ==
							2003) {} else {
							uni.showModal({
								title: '提示',
								content: '请在系统设置中打开定位服务',
								success: function(res) {
									if (res.confirm) {} else if (res.cancel) {}
								}
							});
						}
					}
				});
				//#endif
				// #ifdef APP-PLUS
				let result = await this.$store.dispatch("requestPermissions", 'ACCESS_FINE_LOCATION')
				if (result !== 1) return typeof callback2 == 'function' && callback2('用户拒绝授权');
				// #endif
				// #ifdef MP-WEIXIN
				console.log('调取定位！！！！！！！！！！！');
				uni.getLocation({
					type: 'gcj02',
					success: function(res) {
						that.setCache('getLocationCatch', res);
						typeof callback1 == 'function' && callback1(res);
					},
					fail: function(res) {
						var locationCatch = that.getCache('getLocationCatch');
						if (locationCatch) {
							typeof callback1 == 'function' && callback1(locationCatch);
						} else {
							typeof callback2 == 'function' && callback2(res);
						}
						let showModalTitle = ''
						if (res.errmessage == 'getLocation:fail auth deny' || res.errmessage ==
							'getLocation:fail:auth denied' || res.errmessage ==
							'getLocation:fail authorize no response') {
							// 用户取消定位
						} else if (res.errmessage == 'getLocation:fail system permission denied' || res
							.errmessage == 'getLocation:fail:system permission denied' || res.errmessage ==
							'getLocation:fail:ERROR_NOCELL&WIFI_LOCATIONSWITCHOFF') {
							showModalTitle = '请在系统设置中打开定位服务'
						} else if (res.errmessage == 'getLocation:fail:ERROR_NETWORK') {
							showModalTitle = '获取位置信息失败，网络异常'
						} else if (res.errmessage == 'getLocation:fail:timeout') {
							showModalTitle = '获取位置信息失败，定位超时'
						} else {
							showModalTitle = '获取位置信息失败' + res.errmessage
						}
						if (showModalTitle) {
							// #ifndef APP || H5
							if (showModalTitle == '请在系统设置中打开定位服务') {
								uni.showModal({
									title: '提示',
									content: showModalTitle,
									confirmText: '去设置',
									success: function(res) {
										if (res.confirm) {
											uni.openSetting({
												success(res) {
													console.log(res.authSetting)
												}
											});
											showModalTitle = '';
										} else if (res.cancel) {
											showModalTitle = '';
										}
									}
								});
								return;
							}
							// #endif
							uni.showModal({
								title: '提示',
								content: showModalTitle,
								success: function(res) {
									if (res.confirm) {
										showModalTitle = '';
									} else if (res.cancel) {
										showModalTitle = '';
									}
								}
							});
						}
					}
				});
				// #endif
				
			},
			
			//expire_time过期分钟数
			setCache: function(key, value, expire_time) {
				//如果设置了过期时间，则读取的时候 如果过期，就清除expire_time 过期分钟数
				if (!expire_time) {
					expire_time = 0;
				}
				var expire_time = parseInt(expire_time);
				if (expire_time > 0) {
					var curtime = new Date().getTime()
					uni.setStorageSync(key + '_expiretime_second', expire_time * 60 * 1000);
					uni.setStorageSync(key + '_expiretime', curtime + (expire_time * 60 * 1000));
				}
				return uni.setStorageSync(key, value);
			},
			getCache: function(key) {
				var app = this;
				var cacheVal = uni.getStorageSync(key);
				if (cacheVal) {
					//是不是设置了过期时间：没设置直接返回，设置了判断是否过期
					var expirekey = key + '_expiretime';
					var expiretime = uni.getStorageSync(expirekey);
					if (expiretime) {
						expiretime = parseInt(expiretime)
						//当前时间戳
						var curtime = new Date().getTime()
						// console.log('ct:'+curtime)
						// console.log('et:'+expiretime)
						//判断是不是过期
						if (expiretime < curtime) {
							//过期了 清掉
							// console.log('过期')
							app.removeCache(key)
							app.removeCache(expirekey)
							return '';
						} else {
							// console.log('未过期')
							var cacheSecond = parseInt(uni.getStorageSync(key + '_expiretime_second'));
							app.setCache(expirekey, curtime + cacheSecond);
							return uni.getStorageSync(key);
						}
					} else {
						return cacheVal;
					}
				}
				return cacheVal;
			},
			removeCache: function(key) {
				var $ = this;
				if ($.isNull(key)) {
					uni.clearStorageSync();
				} else {
					uni.removeStorageSync(key);
					uni.removeStorageSync(key + '_expiretime');
				}
			},
		}
	}
</script>

<style lang="scss">
	@import "./common.css";
	.flex{
		display: flex;
		align-items: center;
	}

	/*每个页面公共css */
	view {
		box-sizing: border-box;
	}

	scroll-view::-webkit-scrollbar {
		display: none;
		width: 0;
		height: 0;
		color: transparent;
		background: transparent;
	}

	view::-webkit-scrollbar {
		display: none;
		width: 0;
		height: 0;
		color: transparent;
		background: transparent;
	}

	.bottom_nav {

		// 解决刘海屏
		// margin-top:20px;
		// margin-top:calc(constant(safe-area-inset-top));
		// margin-top:calc(env(safe-area-inset-top)+20px);

		//解决小黑条

	}
</style>