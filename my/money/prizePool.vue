<template>
	<view class="container">
		<!-- 头部信息 -->
		<view class="info_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/tiao_my/pricePool_bg.png'" mode="widthFix" class="top_img"
				@load="isBgLoaded = true">
			</image>
			<view class="header_title flex">
				<view class="back-btn" @click="goBack">
					<uni-icons type="left" size="24" color="#fff"></uni-icons>
				</view>
				<text class="flex">公益奖池</text>
			</view>
		</view>

		<!-- 固定内容区域 -->
		<view class="fixed-content" :style="'margin-top:'+(headHeight+350)+'rpx;'">
			<view class="headerInfo" style="z-index:1003;">
				<view class="headerTip flex">
					<image :src="imgUrl + '/upload/tiao_my/icon1.png'" mode="widthFix" class="rightIcon"></image>
					<text>未领取的绿色消费券将会按比例公益捐赠</text>
				</view>
				<view class="flex headerNum">
					<view class="flex info1">
						<text class="f_title">总捐助次数(次)</text>
						<text class="colorRed">{{count}}</text>
					</view>
					<view class="flex info1">
						<text class="f_title">总捐款(元)</text>
						<text class="colorRed">{{money}}</text>
					</view>
				</view>
			</view>

			<view class="order_list scroll-wrapper">
				<view class="order_title flex">
					<text class="left">平台捐赠记录</text>
					<text class="right" @click="goJz">我的捐赠</text>
				</view>

				<!-- 捐赠记录滚动区域 -->
				<scroll-view scroll-y="true" show-scrollbar="false" class="donation-scroll"
					:style="'height:'+scrollHeight+'px;'" :scroll-animation-duration="300"
					@scrolltolower="onReachScollBottom">
					<o-empty v-if="orderList && orderList.length<=0" imgSize="100" height="100" text="暂无捐赠" />
					<view class="">
						<view class="order_list_item flex" v-for="(item,index) in orderList" :key="index">

							<image :src="item.headimg" mode="" class="order_goods_img" v-if="item.headimg"></image>
							<image :src="imgUrl + '/upload/tiao_my/jkj.png'" mode="" class="order_goods_img" v-else>
							</image>

							<view class="order_goods_info">
								<view class="goods_title">
									<text class="color1">{{item.nickname}}</text>
								</view>
								<view class="goods_tips">
									{{item.latest_issue_date||''}}
								</view>
							</view>
							<view class="order_price">
								<text>{{item.donation_amount ? '+'+item.donation_amount : 0}}</text>
							</view>
						</view>
					</view>

				</scroll-view>
			</view>
		</view>
	</view>
</template>

<script>
	import {baseURL} from '@/common/comUrl.js'

	const app = getApp()
	export default {
		data() {
			return {
				imgUrl: baseURL,
				headHeight: '',
				scrollHeight: 200, // 滚动区域高度
				orderList: [],
				pagenum: 1, // 当前页码
				pagesize: 10, // 每页条数
				count: 0, // 总捐助次数
				money: 0, // 总捐款金额
				total: 0,
				last_page: 0,
				loadStatus: '',
				isBgLoaded: false
			}
		},
		onReady() {
			// 获取头部高度
			uni.createSelectorQuery().select('.header_title').boundingClientRect(data => {
				this.headHeight = data.height
			}).exec()
			// 计算滚动区域高度
			this.calculateScrollHeight()
		},
		onShow() {
			// 延迟100ms，确保DOM渲染完成后再计算
			setTimeout(() => {
				this.calculateScrollHeight();
			}, 100);
		},
		onLoad() {
			// 页面加载时获取数据
			this.getOrderList()
			this.calculateScrollHeight()
		},

		onPullDownRefresh: function() {
			this.pagenum = 1
			this.orderList = []
			this.getOrderList();
		},
		methods: {
			formatTime(timestamp, format = 'YYYY-MM-DD HH:mm:ss') {
				// 处理时间戳（若为10位则转为毫秒）
				let ts = Number(timestamp);
				if (ts.toString().length === 10) {
					ts *= 1000;
				}

				const date = new Date(ts);
				// 兼容 iOS：若直接传字符串（如 '2025-05-31'），先转为 '2025/05/31'
				if (typeof timestamp === 'string' && timestamp.includes('-')) {
					date = new Date(timestamp.replace(/-/g, '/'));
				}

				const options = {
					Y: date.getFullYear(),
					M: date.getMonth() + 1, // 月份从0开始
					D: date.getDate(),
					H: date.getHours(),
					m: date.getMinutes(),
					s: date.getSeconds()
				};

				// 补零处理（如 1 → 01）
				Object.keys(options).forEach(key => {
					if (options[key] < 10) {
						options[key] = '0' + options[key];
					}
				});

				// 替换格式字符串
				return format.replace('YYYY', options.Y)
					.replace('MM', options.M)
					.replace('DD', options.D)
					.replace('HH', options.H)
					.replace('mm', options.m)
					.replace('ss', options.s);
			},
			onReachScollBottom() {
				this.pagenum++
				if (this.pagenum > this.last_page) {
					this.loadStatus = 'noMore'
				} else {

					this.getOrderList()
				}

			},
			// 返回上一页
			goBack() {
				uni.navigateBack()
			},
			// 跳转我的捐赠页面
			goJz() {
				uni.navigateTo({
					url: '/my/money/jzMoney'
				})
			},
			// 计算滚动区域高度
			calculateScrollHeight() {
				const that = this
				// 获取窗口高度
				uni.getSystemInfo({
					success: function(res) {
						const windowHeight = res.windowHeight
						// 获取固定内容区域的高度
						uni.createSelectorQuery().select('.order_list').boundingClientRect(data => {
							if (data) {
								const fixedContentHeight = data.height
								// 计算滚动区域高度 = 窗口高度 - 固定内容区域高度
								that.scrollHeight = windowHeight - data.top - 20;
							}
						}).exec()
					}
				})
			},
			// 获取捐赠排名数据
			getOrderList: function(loadmore) {
				uni.showLoading({
					title: '加载中...'
				})
				const that = this
				app.get('/api/subsidy/donorRanking', {
					page: this.pagenum,
					limit: this.pagesize,
					type: 0
				}, (res) => {
					if (res.code == 200) {
						that.money = res.data.total_donation_amount
						that.count = res.data.total_donation_times
						that.orderList = [...that.orderList, ...res.data.donation_ranking.data]
						that.total = res.data.donation_ranking.total
						that.last_page = res.data.donation_ranking.last_page
					} else {
						uni.showToast({
							title: res.message,
							icon: 'none'
						})
						return
					}
					uni.hideLoading()
				}, function(err) {
					console.error('获取配置失败', err)
				})
			}

		}
	}
</script>

<style scoped lang="less">
	.flex {
		display: flex;
		align-items: center;
	}

	.container {
		position: relative;

		.info_header {
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			background: #fff;
			z-index: 1000;

			.header_title {
				position: relative;
				z-index: 1002;
				font-size: 36rpx;
				padding: 24rpx;
				color: #fff;

				.back-btn {
					position: relative;
					z-index: 1004;
					padding: 10rpx;
					margin-right: 10rpx;
					/* 确保点击区域足够大 */
					min-width: 60rpx;
					min-height: 60rpx;
					display: flex;
					align-items: center;
					justify-content: center;
				}

				image {
					width: 40rpx;
					height: 40rpx;
				}

				text {
					margin: auto;
					z-index: 1003;
				}
			}

			.top_img {
				position: absolute;
				top: 0;
				left: 0;
				width: 100%;
				z-index: 1001;
				pointer-events: none;
				/* 防止图片阻止点击事件 */
			}
		}

		.headerInfo {
			height: 196rpx;
			margin: 20rpx;
			border-radius: 16rpx;

			background-color: #fff;

			.headerTip {
				flex-direction: row;
				height: 60rpx;
				padding: 0 30rpx;
				color: #999999;
				font-size: 24rpx;
				line-height: 60rpx;
				border-radius: 16rpx 16rpx 0 0;
				opacity: 1;
				background: linear-gradient(90deg, #ffeded 0%, #fff7f7 100%);

				.rightIcon {
					width: 28rpx;
					height: 28rpx;
					margin-right: 10rpx;
				}
			}

			.headerNum {
				padding: 20rpx 30rpx 0;
				flex-direction: row;
				justify-content: space-between;
			}

			.info1 {
				flex-direction: column;
				line-height: 1.6;

				.f_title {
					color: #212121;
					font-size: 24rpx;
				}

				.colorRed {
					color: #e61c2c;
					font-size: 40rpx;
					font-weight: 500;
				}
			}

		}

		.fixed-content {
			width: 100%;
			position: relative;
			z-index: 1003;


			/* 无数据状态样式 */
			.empty-box {
				flex-direction: column;
				justify-content: center;
				padding: 80rpx 0;

				.empty-img {
					width: 200rpx;
					height: 200rpx;
					margin-bottom: 30rpx;
				}

				.empty-text {
					font-size: 28rpx;
					color: #999;
				}
			}

			.order_list {
				padding: 0rpx 30rpx;
				margin: 0 20rpx 120rpx;
				// overflow: hidden;
				// overflow-y: scroll;
				// -webkit-overflow-scrolling: touch;
				border-radius: 16rpx;
				background: #ffffff;

				.order_title {
					flex-direction: row;
					justify-content: space-between;
					padding-top: 30rpx;
					margin-bottom: 20rpx;

					.left {
						color: #212121;
						font-size: 36rpx;
						font-weight: bold;
					}

					.right {
						color: #e61c2c;
						font-size: 28rpx;
						font-weight: 500;
						text-decoration: underline;
					}
				}

				/* iOS弹性滚动 */
				.order_list_item {
					width: 100%;
					gap: 14rpx;
					border-bottom: 2rpx solid #F7F7F7;
					flex-direction: row;
					padding: 20rpx;


					// 商品图片样式
					.order_goods_img {
						width: 88rpx;
						height: 88rpx;
						border-radius: 50%;
						margin-right: 10rpx;
						object-fit: cover; // 保持图片比例
					}

					.order_goods_info {
						flex: 1;
						line-height: 2;

						.goods_title {
							font-size: 28rpx;
							color: #212121;

						}

						.goods_tips {
							color: #999999;
							font-size: 22rpx;
						}

					}

					.order_price {
						color: #E61C2C;
					}

				}

				.scroll-wrapper {
					overflow: hidden;
					position: relative;
				}

				.scroll-wrapper scroll-view {
					width: calc(100% + 16px);
					/* 超出容器宽度，隐藏滚动条 */
				}

				::-webkit-scrollbar {
					display: none;
					/* 隐藏滚动条，仅视觉隐藏，手势仍可滚动 */
				}

				// 穿透 scoped 限制，作用于 scroll-view 内部滚动条
				.donation-scroll {

					// 1. 隐藏 WebKit 内核（H5、小程序WebView）滚动条
					&::-webkit-scrollbar {
						display: none !important;
						/* 滚动时也不显示 */
						width: 0 !important;
						height: 0 !important;
					}

					::-webkit-scrollbar {
						display: none;
						/* 隐藏滚动条，仅视觉隐藏，手势仍可滚动 */
					}

					// 2. 隐藏 Firefox 滚动条
					scrollbar-width: none !important;
					// 3. 隐藏 IE/Edge 滚动条
					-ms-overflow-style: none !important;
					// 4. 小程序端额外处理（防止滚动时闪现）
					overflow: auto;
					-webkit-overflow-scrolling: touch;
					/* 优化iOS滚动体验，同时辅助隐藏 */
				}

				// 针对微信小程序原生滚动条的特殊处理（部分版本可能存在）
				::v-deep .donation-scroll::-webkit-scrollbar-thumb {
					display: none !important;
				}

				::v-deep .donation-scroll::-webkit-scrollbar-track {
					display: none !important;
				}
			}

		}
	}
</style>