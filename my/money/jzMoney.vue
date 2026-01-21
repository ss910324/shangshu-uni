<template>
	<view class="container">
		<view class="headerInfo flex">
			<view class="flex info1">
				<text class="f_title">捐助次数(次)</text>
				<text class="colorRed">{{count}}</text>
			</view>
			<view class="flex info1">
				<text class="f_title">总捐款(元)</text>
				<text class="colorRed">{{money}}</text>
			</view>
		</view>
		<scroll-view :style="'height:calc(100vh -138rpx);'" scroll-y="true" class="scroll-Y"
			@scrolltolower="onReachScollBottom">
			<view class="order_list">
				<nodata v-if="orderList && orderList.length<=0"></nodata>

				<view class="order_list_item flex" v-for="(item,index) in orderList" :key="index">
					<image :src="imgUrl + '/upload/tiao_my/jkj.png'" mode="" class="order_goods_img"></image>

					<view class="order_goods_info">
						<view class="goods_title">
							<text class="color1">{{item.nickname}}</text>
						</view>
						<view class="goods_tips">
							{{item.donation_date}}
						</view>
					</view>
					<view class="order_price">
						<text>{{item.donation_amount ? '+'+item.donation_amount : 0}}</text>

					</view>
				</view>

			</view>
		</scroll-view>
	</view>
</template>

<script>
	import {
		baseURL
	} from '@/common/comUrl.js'

	const app = getApp()
	export default {

		data() {
			return {
				pagenum: 1,
				loading: false,
				isload: false,
				imgUrl: baseURL,
				orderList: [],
				count: 0, // 总捐助次数
				money: 0, // 总捐款金额
				total: 0,
				last_page: 0,
				loadStatus: '',
			}
		},
		onLoad() {
			this.getOrderList()
		},

		onPullDownRefresh: function() {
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
			// 获取捐赠记录数据
			getOrderList: function(loadmore) {
				uni.showLoading({
					title: '加载中...'
				})
				const that = this
				app.get('/api/subsidy/memberDonor', {
					pageNum: that.pagenum,
					pageSize: that.pagesize,
					type: 1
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
		.info_header {
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			background: #fff;
		}

		.headerInfo {
			height: 138rpx;
			margin: 20rpx;
			padding: 0 30rpx;
			border-radius: 16rpx;
			flex-direction: row;
			justify-content: space-between;
			background-color: #fff;

			.info1 {
				flex-direction: column;
				line-height: 2;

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

		.order_list {
			padding: 0rpx 30rpx;
			margin: 0 20rpx;
			overflow: hidden;
			overflow-y: scroll;
			-webkit-overflow-scrolling: touch;
			border-radius: 16rpx;
			background: #ffffff;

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
					border-radius: 12rpx;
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

			// 加载状态样式
			.loading {
				display: flex;
				flex-direction: column;
				align-items: center;
				justify-content: center;
				padding: 100rpx 0;

				.spinner {
					width: 40rpx;
					height: 40rpx;
					border: 4rpx solid #eee;
					border-top-color: #e61c2c;
					border-radius: 50%;
					animation: spin 1s linear infinite;
				}

				.loading-text {
					margin-top: 20rpx;
					font-size: 26rpx;
					color: #999;
				}
			}

			// 无数据状态样式
			.no-data {
				display: flex;
				flex-direction: column;
				align-items: center;
				justify-content: center;
				padding: 100rpx 0;

				.no-data-img {
					width: 200rpx;
					height: auto;
					margin-bottom: 30rpx;
				}

				.no-data-text {
					font-size: 28rpx;
					color: #999;
				}
			}

		}
	}
</style>