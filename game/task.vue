<template>
	<view class="task_page">
		<image :src="imgUrl + '/images/game/icon_bg.png'" mode="widthFix" class="image_bg"></image>
		<!-- 头部信息 -->
		<view class="task_header flex"
			:style="{ paddingTop: '44px', backgroundColor: headerBgColor, transition: 'background-color 0.3s ease' }">
			<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
			<view class="header_text flex">游戏共富</view>
		</view>
		<!-- 能量币 数字每隔两秒滚动一次（更新） -->
		<view class="task_center" :style="'padding-top:' + headHeigth + 'px;margin-bottom:' + bottomHeight + 'px;'">
			<!-- 能量币 -->
			<view class="energy_coin flex" :style="'background-image: url(' + imgUrl + '/images/game/icon_12.png);'">
				<image :src="imgUrl + '/images/game/icon_11.png'" mode=""></image>
				<view class="flex coin_right">
					<text class="flex color_1">能量币</text>
					<text class="flex color_1 animate-number">{{ parseInt(gameInfo.energy) }}</text>
				</view>
			</view>
			<!-- 倒计时 -->
			<view class="count_down flex"
				:style="'top:' + headHeigth + 'px;background-image: url(' + imgUrl + '/images/game/icon_3.png);'">
				<text class="flex color_1">{{ gameInfo.daysLeft }}</text>
				<text class="flex color_1">天</text>
			</view>
			<!-- 存钱罐 -->
			<view class="mission_center">
				<view class="store_box" :style="'background-image: url(' + imgUrl + '/images/game/icon_1.png);'">
					<view class="flex store_activate">
						<text class="flex color_1">{{ gameInfo.sequences.length >= 5 && gameInfo.all_count >=
							9 ? '已激活' : '未激活' }}</text>
						<text class="flex color_1">{{ parseInt(gameInfo.energy) }}</text>
						<text class="flex color_1">我的能量币</text>
					</view>
					<view class="task_list flex">
						<view class="list_item" v-for="(item, index) in 5" :key="index">
							<view v-if="!isBallDisabled(index)" @click="clickBall(index)"
								:class="{ 'ball-animation': ballAnimating[index] }">
								<view class="item_pop flex"
									:style="'background-image: url(' + imgUrl + '/images/game/icon_7.png);'">
									<text class="flex">+100</text>
								</view>
								<text class="flex item_text">看广告</text>
							</view>
							<view v-else>
								<view class="item_pop flex"
									:style="'background-image: url(' + imgUrl + '/images/game/icon_6.png);'">
									<text class="flex"
										style="background: linear-gradient(270deg, #ffa1a1 0%, #ffd9d9 99%) !important;">+100</text>
								</view>
								<text class="flex item_text" style="color: #C9A38D !important;">明日再看</text>
							</view>
						</view>
					</view>
				</view>
			</view>
			<!-- 邀请+说明 -->
			<view class="inv_instructions flex">
				<!-- 邀请 -->
				<view class="invi_tation flex"
					:style="'background-image: url(' + imgUrl + '/images/game/icon_10.png);'">
					<view class="inviter_list flex"
						:style="'background-image: url(' + imgUrl + '/images/game/icon_13.png);'">
						<!-- gameInfo.sequences -->
						<view class="list_item flex" v-for="(item, index) in sequList" :key="index"
							@click.stop="onInvited(item, '/game/invitedPage')">
							<image v-if="item.avatar_url" :src="item.avatar_url" mode="aspectFill" class="invi_head"
								@click.stop="onInvited(item, '/game/invitedPage')"></image>
							<image v-else :src="imgUrl + '/images/game/icon_2.png'" mode="" class="icon_add"
								@click.stop="onInvited(item, '/game/invitedPage')"></image>
							<text class="color_2" @click.stop="onInvited(item, '/game/invitedPage')">{{
								item.nickname ? item.nickname : '邀队友' }}</text>
						</view>
					</view>
					<view class="already_invi flex"
						:style="'background-image: url(' + imgUrl + '/images/game/icon_j_8.png);'">
						<text>已邀</text>
						<text>{{ gameInfo.sequences.length }}人</text>
					</view>
					<image :src="imgUrl + '/images/game/icon_8.png'" mode="widthFix" class="inv_btn"
						@click.stop="goPage('/game/invitedPage')"></image>
					<view class="color_2">
						广告观看次数每日24点重置
					</view>
				</view>
				<view style="width: 100%;position: absolute;padding: 0 20rpx;top: 40%;">
					<!-- 广告位 -->
					<view class="advertising_space color_2" v-for="(item,index) in advertInfo" :key="index" v-if="item.type == 2">
						<!-- ad_type    1签到广告，2展示广告 -->
						<ad :unit-id="item.advert_id" class="ad-rewarded" @error="onAdError"></ad>
					</view>
					<!-- 玩法说明 -->
					<view class="playing_method flex">
						<image class="play_title" :src="imgUrl + '/images/game/icon_14.png'" mode=""></image>
						<view class="method_list">
							<text class="flex color_2">畅玩精彩游戏，好礼奖励等你赢！</text>
							<view class="img_list flex">
								<image :src="imgUrl + '/images/game/icon_9.png'" mode=""></image>
								<image :src="imgUrl + '/images/game/icon_4.png'" mode=""></image>
								<image :src="imgUrl + '/images/game/icon_5.png'" mode=""></image>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 倒计时遮罩层 -->
		<view v-if="isCounting" class="countdown-overlay">
			<view class="countdown-content">
				<text class="countdown-text">{{ countDown }}</text>
				<text class="countdown-label">秒后可继续</text>
			</view>
		</view>
		<!-- 弹框 -->
		<view class="ad_model flex" v-if="showModel == true">
			<view class="ad_model_cen flex" :style="'background-image: url(' + imgUrl + '/images/game/icon_t_1.png);'">
				<view class="flex">温馨提示</view>
				<view class="flex">
					<text class="flex">您将进入第三方提供的广告服务</text>
					<text class="flex">请勿相信抽奖或付费等内容。</text>
				</view>
				<view class="ad_btn flex" @click.stop="onPlay">
					<image :src="imgUrl + '/images/game/icon_t_2.png'" mode=""></image>
					<text>浏览视频</text>
				</view>
			</view>
			<image :src="imgUrl + '/images/game/icon_t_3.png'" mode="" class="colse_btn" @click.stop="onClosebtn">
			</image>
		</view>
	</view>
</template>

<script>
	let videoAd = null;
	const app = getApp()
	import {
		baseURL
	} from '@/common/comUrl.js'
	export default {
		data() {
			return {
				showModel: false,
				imgUrl: baseURL,
				headHeigth: 0,
				bottomHeight: 0,
				taskList: [],
				headerBgColor: 'transparent', // 头部背景色，初始为透明
				energyCoin: 0, // 能量币数量
				targetEnergyCoin: 0, // 目标能量币数量
				animationTimer: null, // 每两秒执行一次的主定时器
				animTimer: null, // 数字动画的内部定时器
				ballClickCounts: [0, 0, 0, 0, 0], // 存储每个球的点击次数
				totalClicks: 0, // 总点击次数
				maxTotalClicks: 9, // 最大总点击次数
				maxClicksPerBall: [2, 2, 2, 2, 1], // 每个球的最大点击次数
				ballAnimating: [false, false, false, false, false], // 跟踪每个球的动画状态
				count: 0,
				advertInfo: [], // 广告配置数组，初始化为空数组
				sequList: [],
				gameInfo: {},
				energy: 0,
				countDown: 30, // 倒计时秒数
				isCounting: false, // 是否正在倒计时
				countDownTimer: null, // 倒计时定时器
				ballIndex: null
			}
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'

			uni.createSelectorQuery().select('.task_header').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
			// uni.createSelectorQuery().select('.bottom_filte').boundingClientRect(data => {
			//  this.bottomHeight = data.height
			//  console.log(data)
			// }).exec()

			// 每隔两秒请求一次getBasic函数
			// this.basicTimer = setInterval(() => {
			// 	this.getBasic();
			// }, 2000);

			// 每隔两秒更新能量币数量并触发动画
			// this.animationTimer = setInterval(() => {
			// 	// 随机增加1-100的能量币
			// 	this.targetEnergyCoin += Math.floor(Math.random() * 100) + 1;
			// 	this.animateNumber(this.energyCoin, this.targetEnergyCoin, 1000);
			// }, 2000);
		},
		onShow() {
			this.getBasic()
			this.getadvertConfig()
		},
		onPageScroll(e) {
			// 监听页面滚动，当滚动距离超过50px时，头部背景色变为#EF4250，否则保持透明
			if (e.scrollTop > 50) {
				this.headerBgColor = '#FF7874'
			} else {
				this.headerBgColor = 'transparent'
			}
		},
		onUnload() {
			// 页面卸载时清除所有定时器，避免内存泄漏
			if (this.animationTimer) {
				clearInterval(this.animationTimer);
				this.animationTimer = null;
			}
			if (this.basicTimer) {
				clearInterval(this.basicTimer);
				this.basicTimer = null;
			}
			if (this.animTimer) {
				clearInterval(this.animTimer);
				this.animTimer = null;
			}
			if (this.countDownTimer) {
				clearInterval(this.countDownTimer);
				this.countDownTimer = null;
			}
		},
		methods: {
			onClosebtn() {
				this.showModel = false
			},
			// 记录次数 api/game/ad/view?user_id=75&app_key=jpsprogm
			recordCount() {
				var that = this;
				app.post('/api/game/ad/view', {
					user_id: uni.getStorageSync('user_info').id
				}, (res) => {
					console.log(res, 'res')
					if (res.code == 200) {
						uni.showToast({
							title: res.message,
							icon: 'none'
						});
						that.getBasic()
					} else {
						uni.showToast({
							title: res.message,
							icon: 'none'
						});
					}
				}, (err) => {
					console.error('获取任务失败', err);
				});
			},
			// 获取广告id /api/app/advertConfig
			getadvertConfig() {
				var that = this;
				app.get('/api/app/advertConfig', {}, (res) => {
					console.log(res, 'res')
					if (res.code == 200) {
						that.advertInfo = res.data
					} else {
						uni.showToast({
							title: res.message,
							icon: 'none'
						});
					}
				}, (err) => {
					console.error('获取任务失败', err);
				});
			},
			onAdError(err) {
				console.error('广告加载失败：', err);
				// 错误信息通常包含errCode和errmessage
				let errorMessage = '广告加载失败';
				let errorCode = err.errCode || err.code;
				let errorDetail = err.errmessage || err.message || JSON.stringify(err);

				// 根据错误码提供具体的错误原因
				switch (errorCode) {
					case 1004:
						errorMessage = '广告单元ID无效，请检查配置';
						break;
					case 1005:
						errorMessage = '广告单元ID未审核或已被禁用';
						break;
					case 1006:
						errorMessage = '广告单元ID余额不足';
						break;
					case 1007:
						errorMessage = '广告暂时无法展示，请稍后重试';
						break;
					default:
						errorMessage = `广告加载失败(${errorCode})`;
				}

				// 显示错误信息给用户
				uni.showModal({
					title: '广告加载提示',
					content: errorMessage + '\n' + errorDetail,
					showCancel: false,
					confirmText: '我知道了'
				});

				// 记录到data中，方便调试
				this.adsetError = `错误码: ${errorCode}\n错误详情: ${errorDetail}`;
			},
			// 获取当前用户共富信息 api/game/getBasic
			getBasic() {
				const that = this
				app.get('/api/game/getBasic', {
					user_id: uni.getStorageSync('user_info').id,
				}, (res) => {
					if (res.code == 200) {
						that.gameInfo = res.data
						that.count = res.data.count
						let newEnergy = parseInt(res.data.energy)
						// 只有当能量币数值变化时才触发动画
						if (newEnergy !== that.energyCoin) {
							that.targetEnergyCoin = newEnergy
							// 调用数字滚动动画
							that.animateNumber(that.energyCoin, that.targetEnergyCoin, 1000)
						}

						// 将API返回的count值应用到总点击次数和各球点击次数
						if (res.data.count !== undefined) {
							that.totalClicks = res.data.count

							// 重置ballClickCounts
							that.ballClickCounts = [0, 0, 0, 0, 0]
							let remainingCount = res.data.count

							// 按顺序分配点击次数到各个球，直到用完剩余次数或所有球都达到上限
							for (let i = 0; i < that.ballClickCounts.length && remainingCount > 0; i++) {
								let availableSlots = that.maxClicksPerBall[i] - that.ballClickCounts[i]
								let clicksToAdd = Math.min(availableSlots, remainingCount)
								that.ballClickCounts[i] += clicksToAdd
								remainingCount -= clicksToAdd
							}

							console.log('点击次数分配完成', that.ballClickCounts, '总点击次数', that.totalClicks)
						}

						let perList = res.data.sequences
						let arr = ['', '', '', '', '']
						for (let i = 0; i < arr.length; i++) {
							for (let j = 0; j < perList.length; j++) {
								if (i == j) {
									arr[i] = perList[j]
								}
							}
						}
						that.sequList = arr
						console.log('当前用户共富信息', arr);
					}

				}, function(err) {
					console.error('获取配置失败', err)
				})
			},
			onInvited(item, url) {
				if (item) {
					return
				} else {
					this.goPage(url)
				}
			},
			// 跳转页面
			goPage(url) {
				uni.navigateTo({
					url: url
				})
				if (this.animationTimer) {
					clearInterval(this.animationTimer);
					this.animationTimer = null;
				}
				if (this.basicTimer) {
					clearInterval(this.basicTimer);
					this.basicTimer = null;
				}
				if (this.animTimer) {
					clearInterval(this.animTimer);
					this.animTimer = null;
				}
				if (this.countDownTimer) {
					clearInterval(this.countDownTimer);
					this.countDownTimer = null;
				}
			},
			onBack() {
				// 返回上一页
				uni.navigateBack()
			},
			// 点击球球处理函数
			clickBall(index) {
				this.ballIndex = index
				this.showModel = true
			},
			onPlay() {
				this.showModel = false
				let index = this.ballIndex
				// 检查是否正在倒计时
				if (this.isCounting) {
					return;
				}

				// 检查总点击次数是否已达上限
				if (this.totalClicks >= this.maxTotalClicks) {
					uni.showToast({
						title: '今日次数已用完',
						icon: 'none'
					});
					return;
				}

				// 检查当前球的点击次数是否已达上限
				if (this.ballClickCounts[index] >= this.maxClicksPerBall[index]) {
					uni.showToast({
						title: '该球次数已用完',
						icon: 'none'
					});
					return;
				}

				// 触发透明度动画
				this.ballAnimating[index] = true;

				// 增加点击次数
				this.ballClickCounts[index]++;
				this.totalClicks++;

				// 处理能量币增加逻辑
				this.targetEnergyCoin += 100;
				this.animateNumber(this.energyCoin, this.targetEnergyCoin, 300000);

				// 可以在这里添加看广告的逻辑 
				// uni.showToast({
				// 	title: '获得100能量币',
				// 	icon: 'success'
				// });

				// 启动倒计时
			// this.startCountdown();
			let that = this
			let advert_id = ''
			
			// 查找type=1的广告ID
			that.advertInfo.forEach((item)=>{
				if(item.type == 1){
					// 签到广告
					advert_id = item.advert_id
				}
			})
			
			// 检查是否找到广告ID
			if (!advert_id) {
				console.error('未找到type=1的广告配置')
				uni.showToast({
					title: '广告配置错误',
					icon: 'none'
				})
				return
			}
			
			console.log('准备加载广告，广告ID：', advert_id)
			
			// 显示加载提示
			uni.showLoading({
				title: '广告加载中...',
				mask: true
			})
			
			// 每次都创建新的videoAd对象，避免事件监听器重复绑定
			if (videoAd) {
				// 销毁旧对象
				videoAd = null
				console.log('销毁旧的videoAd对象')
			}

			// 创建新的视频广告对象
			try {
				videoAd = wx.createRewardedVideoAd({
					adUnitId: advert_id
				})
				console.log('创建新的videoAd对象', videoAd)
			} catch (error) {
				console.error('创建广告对象失败：', error)
				uni.hideLoading()
				uni.showToast({
					title: '广告初始化失败',
					icon: 'none'
				})
				return
			}

			// 监听广告加载成功
			videoAd.onLoad(() => { 
				console.log('广告加载成功')
				uni.hideLoading()
			})

			// 监听广告加载错误
			videoAd.onError((err) => { 
				console.error('广告加载失败：', err)
				uni.hideLoading()
				
				let errorMsg = '广告加载失败'
				switch (err.errCode) {
					case 1004:
						errorMsg = '广告ID无效'
						break
					case 1005:
						errorMsg = '广告未审核或已禁用'
						break
					case 1006:
						errorMsg = '广告余额不足'
						break
					case 1007:
						errorMsg = '广告暂时无法展示'
						break
					default:
						errorMsg = `广告加载失败(${err.errCode})`
				}
				
				uni.showToast({
					title: errorMsg,
					icon: 'none',
					duration: 2000
				})
				
				// 销毁广告对象，避免内存泄漏
				if (videoAd) {
					videoAd = null
					console.log('广告加载失败，已销毁videoAd对象')
				}
			})

			// 监听广告关闭
			videoAd.onClose(res2 => {
				console.log('广告关闭', res2)
				uni.hideLoading()
				
				if (res2 && res2.isEnded) {
					// 用户看完广告
					that.recordCount()
					
				} else {
					// 用户中途关闭广告
					uni.showToast({
						title: '请看完广告才能获得奖励',
						icon: 'none'
					})
					that.getBasic()
				}
				
				// 广告关闭后销毁对象
				if (videoAd) {
					videoAd = null
					console.log('广告关闭后，已销毁videoAd对象')
				}
			})

			// 先加载广告，等待加载成功后再显示
			console.log('开始加载广告...')
			videoAd.load().then(() => {
				console.log('广告加载完成，准备显示')
				uni.hideLoading()
				return videoAd.show()
			}).then(() => {
				console.log('广告显示成功')
			}).catch(err => {
				console.error('广告加载或显示失败：', err)
				uni.hideLoading()
				
				let errorMsg = '广告加载失败，请稍后重试'
				if (err.errCode) {
					switch (err.errCode) {
						case 1004:
							errorMsg = '广告ID无效'
							break
						case 1005:
							errorMsg = '广告未审核或已禁用'
							break
						case 1006:
							errorMsg = '广告余额不足'
							break
						case 1007:
							errorMsg = '广告暂时无法展示'
							break
						case 1008:
							errorMsg = '广告加载超时'
							break
						default:
							errorMsg = `广告加载失败(${err.errCode})`
					}
				}
				
				uni.showToast({
					title: errorMsg,
					icon: 'none',
					duration: 2000
				})
				
				// 销毁广告对象，避免内存泄漏
				if (videoAd) {
					videoAd = null
					console.log('广告加载失败，已销毁videoAd对象')
				}
			})

				// 动画结束后重置状态
				setTimeout(() => {
					this.ballAnimating[index] = false;
				}, 1000); // 与CSS过渡时间保持一致
			},
			// 启动倒计时
			startCountdown() {
				this.countDown = 30;
				this.isCounting = true;

				// 清除之前可能存在的定时器
				if (this.countDownTimer) {
					clearInterval(this.countDownTimer);
					this.countDownTimer = null;
				}

				// 开始倒计时
				this.countDownTimer = setInterval(() => {
					this.countDown--;

					// 倒计时结束
					if (this.countDown <= 0) {
						this.endCountdown();
					}
				}, 1000);
			},
			// 结束倒计时
			endCountdown() {
				// 清除定时器
				if (this.countDownTimer) {
					clearInterval(this.countDownTimer);
					this.countDownTimer = null;
				}

				// 重置状态
				this.isCounting = false;
				this.countDown = 30;

				// 调用recordCount函数
				this.recordCount();
			},
			// 检查球是否已达到最大点击次数
			isBallDisabled(index) {
				return this.ballClickCounts[index] >= this.maxClicksPerBall[index];
			},
			// 数字滚动动画 - 使用简单的递增方式实现（兼容小程序环境）
			animateNumber(start, end, duration) {
				const stepCount = 20; // 动画步数
				const stepDuration = duration / stepCount; // 每步时长
				const increment = (end - start) / stepCount; // 每步增量
				let current = start;
				let stepIndex = 0;
				const that = this;

				// 清除之前可能存在的动画定时器
				if (this.animTimer) {
					clearInterval(this.animTimer);
					this.animTimer = null;
				}

				// 使用setInterval实现简单的数字递增动画
				this.animTimer = setInterval(() => {
					stepIndex++;
					current += increment;

					// 确保最后一步准确到达目标值
					if (stepIndex >= stepCount) {
						current = end;
						clearInterval(this.animTimer);
						this.animTimer = null;
					}

					that.energyCoin = Math.floor(current);
				}, stepDuration);
			}
		}
	}
</script>
<style>
	page {
		background-color: #fff;
	}
</style>
<style lang="scss" scoped>
	.color_1 {
		color: #662500;
	}

	.color_2 {
		color: #A6420C;
	}

	.ad_model {
		background-color: rgba(0, 0, 0, 0.5);
		width: 100%;
		height: 100vh;
		position: fixed;
		top: 0;
		padding: 0 50px;
		z-index: 999;
		flex-direction: column;
		justify-content: center;

		.ad_model_cen {
			background-size: 100% 100%;
			width: 100%;
			height: 568rpx;
			flex-direction: column;
			justify-content: center;
			padding: 0 38px;

			view:nth-child(1) {
				color: rgb(33, 33, 33);
				font-size: 40rpx;
				font-weight: bold;
				margin-bottom: 30rpx;
				margin-top: 30rpx;
			}

			view:nth-child(2) {
				flex-direction: column;
				justify-content: center;
				color: rgb(33, 33, 33);
				font-size: 30rpx;

				text:nth-child(1) {
					margin-bottom: 10rpx;
				}
			}
		}

		.ad_btn {
			justify-content: center;
			margin-top: 50rpx;

			image {
				width: 44rpx;
				height: 44rpx;
				margin-right: 18rpx;
			}

			text {
				color: rgb(255, 255, 255);
				font-size: 30rpx;
			}

			width: 100%;
			height: 92rpx;
			border-radius: 130rpx;
			opacity: 1;
			background: linear-gradient(270deg, rgb(230, 44, 59) 0%, rgb(247, 67, 82) 100%);
		}

		.colse_btn {
			width: 88rpx;
			height: 88rpx;
			margin-top: 20rpx;
		}
	}


	.task_page {
		position: relative;

		.already_invi {
			position: absolute;
			left: 5%;
			bottom: 20%;
			font-size: 24rpx;
			width: 102rpx;
			height: 112rpx;
			flex-direction: column;
			justify-content: center;
			color: #fff;
			background-size: 100% 100%;
			padding-bottom: 15rpx;
		}

		.image_bg {
			width: 100%;
			position: absolute;
			top: 0;
			left: 0;
			z-index: 0;
		}

		.task_header {
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			color: #fff;
			z-index: 100;
			font-size: 36rpx;
			padding: 24rpx 20rpx;

			image {
				width: 40rpx;
				height: 40rpx;
			}

			text {
				margin: auto;
			}

			.header_text {
				width: 100%;
				justify-content: center;
				font-size: 36rpx;
			}
		}

		.task_center {
			position: relative;
			z-index: 1;
			padding: 0 30rpx;

			.energy_coin {
				width: 268rpx;
				height: 88rpx;
				border-radius: 150rpx;
				opacity: 1;
				background-size: 100% 100%;

				image {
					width: 88rpx;
					height: 88rpx;
					margin-right: 12rpx;
				}

				.coin_right {
					flex-direction: column;
					align-items: flex-start !important;
				}

				text:nth-child(1) {
					font-size: 22rpx;
				}

				text:nth-child(2) {
					font-size: 40rpx;
					font-weight: 600;
				}
			}

			/* 数字滚动动画样式 */
			.animate-number {
				transition: all 0.5s ease;
			}

			.count_down {
				background-size: 100% 100%;
				width: 112rpx;
				height: 132rpx;
				justify-content: center;
				align-items: flex-end !important;
				padding-bottom: 15rpx;
				position: absolute;
				right: 30rpx;

				text:nth-child(1) {
					font-size: 48rpx;
					font-weight: 700;
					margin-right: 5rpx;
				}

				text:nth-child(2) {
					font-size: 24rpx;
					margin-bottom: 10rpx;
				}
			}

			.mission_center {
				padding-top: 108rpx;
				position: relative;
				z-index: 3;

				.store_box {
					width: 100%;
					height: 540rpx;
					background-size: 100% 100%;
					position: relative;

					// justify-content: center;
					.store_activate {
						width: 100%;
						padding-top: 120rpx;
						flex-direction: column;

						text {
							font-size: 24rpx;
						}

						text:nth-child(2) {
							font-size: 64rpx;
							font-weight: 700;
						}
					}

				}

				.task_list {
					width: 100%;
					justify-content: space-between;

					.list_item {
						position: absolute;
						animation: floatAnimation 2s ease-in-out infinite; // 添加悬浮动画

						.item_pop {
							width: 100rpx;
							height: 100rpx;
							background-size: 100% 100%;
							align-items: flex-end;
							transition: opacity 0.8s ease;

							text {
								width: 96rpx;
								height: 32rpx;
								border-radius: 68rpx;
								opacity: 1;
								background: linear-gradient(270deg, #ff5454 0%, #ffa8a8 99%);
								justify-content: center;
								color: #fff;
								font-size: 24rpx;
								transition: opacity 0.8s ease;
							}
						}

						// 透明度动画效果
						.ball-animation .item_pop,
						.ball-animation .item_text {
							opacity: 0;
							animation: fadeIn 2s ease forwards;
						}

						@keyframes fadeIn {
							0% {
								opacity: 0;
							}

							100% {
								opacity: 1;
							}
						}

						.item_text {
							width: 100rpx;
							font-size: 24rpx;
							color: #995C39;
							justify-content: center;
							transition: opacity 0.8s ease;
						}
					}

					// 为不同位置的元素设置不同的动画延迟，使动画更自然
					.list_item:nth-child(1) {
						top: 80rpx;
						left: 0;
						animation-delay: 0s;
					}

					.list_item:nth-child(2) {
						top: -40rpx;
						left: 116rpx;
						animation-delay: 0.4s;
					}

					.list_item:nth-child(3) {
						top: -114rpx;
						left: 294rpx;
						animation-delay: 0.8s;
					}

					.list_item:nth-child(4) {
						top: -40rpx;
						right: 116rpx;
						animation-delay: 1.2s;
					}

					.list_item:nth-child(5) {
						top: 80rpx;
						right: 0rpx;
						animation-delay: 1.6s;
					}
				}

				// 定义悬浮动画
				@keyframes floatAnimation {

					0%,
					100% {
						transform: translateY(0);
					}

					50% {
						transform: translateY(-10rpx);
					}
				}

			}

			.inv_instructions {
				width: 100%;
				height: 994rpx;
				border-radius: 44rpx;
				opacity: 1;
				background: linear-gradient(180deg, #f7e2b7 0%, #ffeabd 98%);
				padding: 0 20rpx;
				position: relative;
				z-index: 2;
				top: -85rpx;
				justify-content: center;

				.invi_tation {
					width: 94%;
					min-height: 496rpx;
					background-size: 100% 100%;
					position: absolute;
					top: -13%;
					padding: 30rpx;
					flex-direction: column;
					justify-content: flex-end;

					.list_item:nth-child(1) {
						margin-top: -3%;
					}

					.list_item:nth-child(2) {
						margin-top: 6%;
					}

					.list_item:nth-child(3) {
						margin-top: 12%;
					}

					.list_item:nth-child(4) {
						margin-top: 6%;
					}

					.list_item:nth-child(5) {
						margin-top: -3%;
					}

					.inviter_list {
						width: 100%;
						justify-content: space-between;
						height: 154rpx;
						position: relative;
						z-index: 4;
						background-size: 100% 100%;
						margin-top: 14%;

						.list_item {
							flex-direction: column;
							width: 100rpx;
							height: 100rpx;
							border-radius: 24rpx;
							opacity: 1;
							background: #fcf0d4;
							padding: 10rpx 14rpx;
							justify-content: flex-end;

							.icon_add {
								width: 34rpx;
								height: 34rpx;
								margin-bottom: 10rpx;
							}

							.invi_head {
								width: 68rpx;
								height: 68rpx;
								border-radius: 20rpx;
								opacity: 1;
								margin-top: -25rpx;
							}

							text:nth-child(1) {
								width: 100%;
								height: 68rpx;
								background-color: rosybrown;
							}

							text:nth-child(2) {
								width: 100%;
								white-space: nowrap;
								overflow: hidden;
								text-overflow: ellipsis;
								font-size: 24rpx;
								display: inline-block;
							}
						}
					}

					.inv_btn {
						width: 100%;
						margin-top: 16rpx;
					}

				}

				.advertising_space {
					width: 100%;
					justify-content: center;
					height: 200rpx;
					border-radius: 38rpx;
					opacity: 1;
					// background: #ffffff;
				}

				.playing_method {
					margin-top: 30rpx;
					width: 100%;
					justify-content: center;
					flex-direction: column;

					.play_title {
						width: 150rpx;
						height: 30rpx;
						margin-bottom: 30rpx;
					}

					.method_list {
						width: 100%;
						height: 296rpx;
						border-radius: 38rpx;
						opacity: 1;
						background: #ffffff;

						text {
							font-size: 28rpx;
							width: 100%;
							height: 60rpx;
							border-radius: 38rpx 38rpx 0 0;
							opacity: 1;
							background: #fff3d6;
							justify-content: center;
						}

						.img_list {
							padding: 20rpx 24rpx;
							justify-content: space-between;

							image {
								width: 184rpx;
								height: 180rpx;
							}
						}
					}
				}
			}




		}

		/* 倒计时遮罩层样式 */
		.countdown-overlay {
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			background-color: rgba(0, 0, 0, 0.5);
			display: flex;
			justify-content: center;
			align-items: center;
			z-index: 9999;
		}

		.countdown-content {
			background-color: #fff;
			padding: 60rpx 80rpx;
			border-radius: 30rpx;
			display: flex;
			flex-direction: column;
			align-items: center;
			box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.2);
		}

		.countdown-text {
			font-size: 80rpx;
			font-weight: bold;
			color: #EF4250;
			margin-bottom: 10rpx;
		}

		.countdown-label {
			font-size: 32rpx;
			color: #666;
		}

	}
</style>