<template>
	<!-- 玩游戏 -->
	<view class="play_game">
		<image :src="imgUrl + '/images/game/icon_j_bg.png'" mode="widthFix" class="image_bg"></image>
		<view class="task_header flex"
			:style="{ paddingTop: '44px', backgroundColor: headerBgColor, transition: 'background-color 0.3s ease' }">
			<view class="header_text flex">玩游戏</view>
		</view>


		<view class="game_cont" :style="'margin-top:' + headHeigth + 'px;'">
			<view class="top_jifen" :style="'background-image: url(' + imgUrl + '/images/game/icon_15.png);'">
				<view class="top_text flex">
					<view class="flex">
						<text>{{ energy }}</text> 能量
					</view>
					<view class="flex">
						每月预计可兑换<text>{{ gameInfo.point }}</text>积分
					</view>
				</view>
				<image v-if="gameInfo.join == null || gameInfo.join == ''" :src="imgUrl + '/images/game/icon_16.png'"
					mode="widthFix" class="top_box_btn" @click.stop="onParticipate"></image>
				<image v-else :src="imgUrl + '/images/game/icon_17.png'" mode="widthFix" class="top_box_btn"
					@click.stop="goDothetask"></image>
			</view>
			<!-- 广告位 -->
			<view class="advertising_space flex" v-for="(item,index) in advertInfo" :key="index" v-if="item.type == 2">
				<!-- ad_type    1签到广告，2展示广告 -->
				<ad :unit-id="item.advert_id" class="ad-rewarded" @error="onAdError"></ad>
			</view>
			<!-- 热门推荐 -->
			<view class="game_box">
				<view class="box_title flex">
					<view class="flex">
						<text class="flex line_"></text>
						<image :src="imgUrl + '/images/game/icon_18.png'" mode="heightFix" class="title_img"></image>
					</view>
				</view>
				<view class="ranking_list">
					<view class="top_three flex">
						<!-- rankList[0].game_app.logo appname category_3_name -->
						<view class="three_list_1 three_list_item flex"
							:style="'background-image: url(' + imgUrl + '/images/game/icon_25.png);'">
							<image :src="popularityTop[0].game_app.logo" mode="" class="game_img mb_15"></image>
							<image :src="imgUrl + '/images/game/icon_19.png'" mode="" class="nun_img mb_15"></image>
							<text class="text_1 flex mb_15">{{popularityTop[0].game_app.appname}}</text>
							<text class="text_2 flex mb_15">{{popularityTop[0].game_app.category_3_name}}</text>
							<text class="flex btn_text" @click.stop="onPlay(popularityTop[0])">立即玩</text>
						</view>
						<view class="three_list_2 three_list_item flex"
							:style="'background-image: url(' + imgUrl + '/images/game/icon_26.png);'">
							<image :src="popularityTop[1].game_app.logo" mode="" class="game_img mb_15"></image>
							<image :src="imgUrl + '/images/game/icon_20.png'" mode="" class="nun_img mb_15"></image>
							<text class="text_1 flex mb_15">{{popularityTop[1].game_app.appname}}</text>
							<text class="text_2 flex mb_15">{{popularityTop[1].game_app.category_3_name}}</text>
							<text class="flex btn_text" @click.stop="onPlay(popularityTop[1])">立即玩</text>
						</view>
						<view class="three_list_3 three_list_item flex"
							:style="'background-image: url(' + imgUrl + '/images/game/icon_27.png);'">
							<image :src="popularityTop[2].game_app.logo" mode="" class="game_img mb_15"></image>
							<image :src="imgUrl + '/images/game/icon_21.png'" mode="" class="nun_img mb_15"></image>
							<text class="text_1 flex mb_15">{{popularityTop[2].game_app.appname}}</text>
							<text class="text_2 flex mb_15">{{popularityTop[2].game_app.category_3_name}}</text>
							<text class="flex btn_text" @click.stop="onPlay(popularityTop[2])">立即玩</text>
						</view>
					</view>
					<view>
						<view class="list_item flex" v-for="(item, index) in popularityTop" :key="index"
							v-if="index != 0 && index != 1 && index != 2 ">
							<view class="flex item_left">
								<text class="text_3">{{ index >= 9 ? (index + 1) : '0' +( index + 1)}}</text>
								<image :src="item.game_app.logo_square" mode=""></image>
								<view class="flex text_view">
									<text class="text_1 flex">{{item.game_app.appname}}</text>
									<text class="text_2 flex">{{item.game_app.category_3_name}}</text>
								</view>
							</view>
							<text class="flex btn_text" @click.stop="onPlay(item)">立即玩</text>
						</view>
					</view>
				</view>
			</view>
			<!-- 最新游戏 -->
			<view class="game_box">
				<view class="box_title flex">
					<view class="flex">
						<text class="flex line_"></text>
						<image :src="imgUrl + '/images/game/icon_22.png'" mode="heightFix" class="title_img"></image>
					</view>
					<view class="flex">
						<text class="text_5" @click.stop="goPage('/game/allGames')">查看更多</text>
						<uni-icons type="right" size="20" color="#999999"></uni-icons>
					</view>
				</view>
				<view class="game_list flex">
					<view class="list_item" v-for="(item, index) in rankList" :key="index">
						<text class="item_text flex">{{item.game_app.category_2_name}}</text>
						<image :src="item.game_app.banner?item.game_app.banner:(imgUrl + '/images/game/icon_j_th.png')"
							mode="aspectFill"></image>
						<view class="item_bottom flex">
							<view class="flex bottom_left">
								<text class="text_1 flex">{{item.game_app.appname}}</text>
								<text class="text_2 flex">{{item.game_app.category_3_name}}</text>
							</view>
							<text class="flex btn_text" @click.stop="onPlay(item)">立即玩</text>
						</view>
					</view>
				</view>
				<!-- 加载状态提示 -->
				<view class="load-more flex" v-if="rankList.length > 0">
					<text v-if="loading">加载中...</text>
					<text v-else-if="!hasMore">没有更多数据了</text>
					<text v-else>上拉加载更多</text>
				</view>
			</view>

		</view>
		<Tabbar :currentPage="currentPage" />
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
				imgUrl: baseURL,
				headHeigth: 0,
				bottomHeight: 0,
				gameInfo: {},
				headerBgColor: 'transparent', // 头部背景色，初始为透明
				energy: 0,
				popularityTop: [],
				rankList: [],
				page: 1,
				loading: false, // 加载状态
				hasMore: true, // 是否有更多数据
				total: 0, // 总数据条数
				perPage: 10, // 每页数据条数
				currentPage: '',
				advertInfo:[]
			}
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.task_header').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
		},
		onPageScroll(e) {
			// 监听页面滚动，当滚动距离超过50px时，头部背景色变为#EF4250，否则保持透明
			if (e.scrollTop > 50) {
				this.headerBgColor = '#EF4250'
			} else {
				this.headerBgColor = 'transparent'
			}
		},
		onShow() {
			uni.hideTabBar()
			this.getBasic()
			this.getRankLists()
			this.getPopularityTop()
			this.getadvertConfig()
			const currentPage = getCurrentPages().pop();
			this.currentPage = currentPage.route;
		},
		methods: {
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
			// 点击立即玩
			onPlay(item) {
				if (this._openingJdMiniProgram) return
				if (!item.game_app.appid) {
					uni.showToast({
						title: '游戏不存在',
						icon: 'none'
					})
					this._openingJdMiniProgram = false
					return
				}

				let appId = item.game_app.appid
				let path = uni.getStorageSync('path')
				let envVersion = uni.getStorageSync('envVersion')
				const done = () => {
					setTimeout(() => {
						this._openingJdMiniProgram = false
					}, 300)
				}
				uni.navigateToMiniProgram({
					appId,
					path,
					envVersion,
					success: () => {
						done()
					},
					fail: (err) => {
						const msg = (err && (err.errMsg || err.errmsg || err.message)) ? String(err.errMsg ||
							err.errmsg || err.message) : ''
						// 用户点击取消：按需求弹 4 次提示框
						if (msg.includes('cancel')) {
							done()
							return
						}
						// 其它失败：尝试下一个 path（如无兜底则提示一次失败）
						if (idx + 1 < paths.length) return tryOpen(idx + 1)
						done()
					}
				})
			},
			// 跳转页面
			goPage(url) {
				uni.navigateTo({
					url: url
				})
			},
			// 获取人气top10api/game/getPopularityTop 
			getPopularityTop() {
				const that = this
				app.get('/api/game/getPopularityTop', {}, (res) => {
					console.log(res);
					that.popularityTop = res.data.popularityTop
				}, function(err) {
					console.error('获取配置失败', err)
				})
			},
			// 获取 畅销分页列表 /api/game/getRankLists
			getRankLists() {
				// 如果已经在加载中或者没有更多数据了，直接返回
				if (this.loading || !this.hasMore) {
					return;
				}

				const that = this
				// 设置加载状态为true
				that.loading = true

				app.get('/api/game/getRankLists', {
					limit: that.perPage,
					page: that.page
				}, (res) => {
					console.log(res);

					// 更新总数据条数
					that.total = res.data.selling_list.total;

					// 如果是第一页，直接赋值；否则，追加数据
					if (that.page === 1) {
						that.rankList = res.data.selling_list.data;
					} else {
						that.rankList = that.rankList.concat(res.data.selling_list.data);
					}

					// 判断是否还有更多数据
					that.hasMore = that.rankList.length < that.total;

					// 加载状态改为false
					that.loading = false;

				}, function(err) {
					console.error('获取配置失败', err);
					// 加载失败，也需要将加载状态改为false
					that.loading = false;
				})
			},
			// 去做任务
			goDothetask() {
				uni.navigateTo({
					url: '/game/task'
				})
			},
			// 获取当前用户共富信息 api/game/getBasic
			getBasic() {
				const that = this
				app.get('/api/game/getBasic', {
					user_id: uni.getStorageSync('user_info').id,
				}, (res) => {
					if (res.code == 200) {
						that.gameInfo = res.data
						that.energy = parseInt(res.data.energy)

						uni.setStorageSync('path', res.data.cps)
						uni.setStorageSync('envVersion', res.data.env_version)
						console.log('当前用户共富信息', res);
					}

				}, function(err) {
					console.error('获取配置失败', err)
				})
			},
			// 点击参与共富 api/game/invite/success?user_id=64&inviter_id=0
			onParticipate() {
				// console.log(this.gameInfo);
				// return
				const that = this
				app.post('/api/game/invite/success', {
					user_id: uni.getStorageSync('user_info').id,
					inviter_id: uni.getStorageSync('share_mid') || 0
				}, (res) => {
					console.log(res);
					if (res.code == 200) {
						uni.showToast({
							title: '参与成功！',
							icon: 'none'
						})
						that.getBasic()
					} else {
						uni.showToast({
							title: res.message,
							icon: 'none'
						})
					}

				}, function(err) {
					console.error('获取配置失败', err)
				})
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
			// 页面滚动到底部时触发
			onReachBottom() {
				// 如果还有更多数据且没有在加载中，加载下一页
				if (this.hasMore && !this.loading) {
					this.page++;
					this.getRankLists();
				}
			},
		}
	}
</script>

<style lang="scss" scoped>
	.mb_15 {
		margin-bottom: 15rpx;
	}

	.play_game {
		// position: relative;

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

			// background-color: #F74352;
			text {
				margin: auto;
			}

			.header_text {
				width: 100%;
				justify-content: center;
				font-size: 36rpx;
			}
		}

		.game_cont {
			padding: 20rpx;

			.top_jifen {
				width: 100%;
				height: 426rpx;
				background-size: 100% 100%;
				position: relative;

				.top_text {
					position: absolute;
					left: 6%;
					top: 39%;
					font-size: 24rpx;
					color: #212121;
					flex-direction: column;
					align-items: flex-start !important;

					text {
						color: #E61C2C !important;
						font-size: 40rpx !important;
						font-weight: 700;
					}
				}

				.top_box_btn {
					width: 95%;
					position: absolute;
					bottom: 4%;
					left: 0;
					right: 0;
					margin: auto;
				}
			}

			.advertising_space {
				width: 100%;
				height: 200rpx;
				border-radius: 16rpx;
				opacity: 1;
				// background: #ffdede;
				justify-content: center;
				color: #e61c2c;
				font-size: 32rpx;
				font-weight: bold;
				margin: 20rpx 0 30rpx 0;
			}

			// 加载状态提示样式
			.load-more {
				justify-content: center;
				align-items: center;
				height: 80rpx;
				color: #999999;
				font-size: 28rpx;
				margin-bottom: 20rpx;
			}

			.game_box {
				.btn_text {
					width: 118rpx;
					height: 48rpx;
					border-radius: 160rpx;
					opacity: 1;
					background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
					color: #ffffff;
					font-size: 26rpx;
					justify-content: center;
				}

				.text_1 {
					color: #212121;
					font-size: 30rpx;
					font-weight: bold;
				}

				.text_2 {
					color: #999999;
					font-size: 24rpx;
				}

				.text_3 {
					color: #212121;
					font-size: 36rpx;
					font-weight: bold;
				}

				.box_title {
					justify-content: space-between;

					.line_ {
						width: 8rpx;
						height: 34rpx;
						border-radius: 160rpx;
						opacity: 1;
						background: linear-gradient(270deg, #f33d3d 0%, #ff5c5c 100%);
						margin-right: 12rpx;
					}

					.title_img {
						width: 144rpx;
						height: 36rpx;
					}

					.text_5 {
						color: #999999;
						font-size: 26rpx;
					}
				}

				.ranking_list {
					.top_three {
						width: 100%;
						justify-content: space-between;
						padding-top: 90rpx;
						margin-bottom: 20rpx;

						.three_list_2 {
							margin-bottom: 30rpx;
						}

						.three_list_item {
							flex-direction: column;
							width: 220rpx;
							height: 296rpx;
							background-size: 100% 100%;

							.game_img {
								width: 130rpx;
								height: 130rpx;
								margin-top: -65rpx;
							}

							.nun_img {
								width: 44rpx;
								height: 44rpx;
							}
						}
					}

					.list_item {
						justify-content: space-between;
						width: 100%;
						margin-bottom: 40rpx;

						.item_left {
							image {
								width: 80rpx;
								height: 80rpx;
								border-radius: 16rpx;
								margin: 0 20rpx;
							}

							.text_view {
								flex-direction: column;
								align-items: flex-start !important;
							}
						}
					}
				}

				.game_list {
					padding-top: 24rpx;
					flex-wrap: wrap;

					.list_item:nth-child(2n) {
						margin-right: 0 !important;
					}

					.list_item {
						width: 48%;
						position: relative;
						background: #ffffff;
						margin-right: 22rpx;
						margin-bottom: 20rpx;
						border-radius: 0 0 16rpx 16rpx;

						.item_text {
							width: 90rpx;
							height: 48rpx;
							border-radius: 16rpx 0 16rpx 0;
							opacity: 1;
							background: #ffffff8a;
							backdrop-filter: blur(16rpx);
							color: #212121;
							font-size: 26rpx;
							justify-content: center;
							position: absolute;
							top: 0;
							left: 0;
						}

						image {
							width: 100%;
							height: 176rpx;
							border-radius: 16rpx 16rpx 0 0;
						}

						.item_bottom {
							width: 100%;
							height: 120rpx;
							border-radius: 0 0 16rpx 16rpx;
							opacity: 1;
							justify-content: space-between;
							padding: 0 16rpx;
						}

						.bottom_left {
							flex-direction: column;
							align-items: flex-start !important;
							width: 60%;

							text:nth-child(1) {
								white-space: nowrap;
								overflow: hidden;
								text-overflow: ellipsis;
								display: inline-block;
								width: 100%;
							}
						}
					}
				}




			}







		}

	}
</style>