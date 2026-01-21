<template>
	<view class="container">
		<view class="switch_tab flex">
			<view class="tab_item flex" v-for="(item,index) in tabList" :key="index"
				:class="currentIndex == index?'act_tab':''" @click="onSelectedTabs(index)">{{item}}</view>
		</view>
		<scroll-view :style="'margin-top:'+headHeigth+'px;height:calc(100vh - '+(headHeigth+50)+'px);'" scroll-y="true"
			class="scroll-Y" @scrolltolower="onReachScollBottom">
			<view class="order_list">
				<nodata v-if="orderList && orderList.length<=0"></nodata>


				<view class="order_list_item flex" v-for="(item,index) in orderList" :key="index">
					<image :src="imgUrl + '/upload/tiao_my/jkj.png'" mode="" class="order_goods_img"
						@load="isBgLoaded = true"></image>
					<!-- 加载中占位 -->
					<view class="signModal__loading" v-if="!isBgLoaded">
						<view class="loading-spinner"></view>
					</view>
					<view class="order_goods_info">
						<view class="goods_title">
							<text class="color1">{{item.subsidy_amount ? item.subsidy_amount : 0}}</text>
							<text v-if="st == 1">个健康金待领取</text>
							<text v-if="st == 2">个健康金已领取</text>
							<text v-if="st == 3">个健康金已捐赠</text>
						</view>
						<view class="goods_tips">
							<text
								v-if="st == 1 && item.claim_expired_time">{{formatTime(item.claim_expired_time)}}后将捐赠</text>
							<text v-if="st == 2">已发放</text>
							<text v-if="st == 3">已捐赠公益池</text>
						</view>
					</view>

					<view class="order_right_btn">
						<view v-if="st == 1" class="btns btn1" @click="toClaim(item.id)">去领取</view>
						<view v-if="st == 2" class="btns btn2">已领取</view>
						<view v-if="st == 3" class="btns btn2">已捐赠</view>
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
				imgUrl: baseURL,
				pagenum: 1,
				loading: false,
				isload: false,
				nomore: false,
				nodata: false,
				currentIndex: 0, //默认选中的tab
				st: 1,
				tabList: ['待领取', '已领取', '已捐赠'],
				orderList: [],
				total: 0,
				last_page: 0,
				pagesize: 10,
				isBgLoaded: false,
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
			onReachScollBottom() {
				this.pagenum++
				if (this.pagenum > this.last_page) {
					this.loadStatus = 'noMore'
				} else {

					this.getOrderList()
				}

			},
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
			// tab切换
			onSelectedTabs(index) {
				this.currentIndex = index;
				this.st = index + 1
				this.pagenum = 1;
				this.orderList = []
				this.getOrderList()
			},
			toClaim(id) {
				const that = this
				app.get('/api/subsidy/receiveSubsidy', {
					id: id,
				}, function(res) {
					that.orderList = []
					that.getOrderList()

					uni.showToast({
						title: res.message,
						icon: 'none'
					})

				});
			},
			// 获取健康金
			getOrderList: function(loadmore) {
				uni.showLoading({
					title: '加载中...'
				})
				const that = this
				app.get('/api/subsidy/subsidyDonorList', {
					pageNum: that.pagenum,
					pageSize: that.pagesize,
					type: this.st
				}, (res) => {
					if (res.code == 200) {
						that.orderList = [...that.orderList, ...res.data.data]

						that.total = res.data.total
						that.last_page = res.data.last_page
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

		.switch_tab {
			width: 100%;
			padding: 0 30rpx;
			justify-content: space-between;
			background-color: #fff;

			.tab_item {
				height: 84rpx;
				justify-content: center;
				position: relative;
				color: #999999;
				font-size: 28rpx;
			}

			.act_tab {
				color: #212121;
				font-size: 30rpx;
				font-weight: bold;
			}

			.act_tab:after {
				content: '';
				transition: 'width 0.3s ease, left 0.3s ease';
				position: absolute;
				right: 0;
				left: 0;
				bottom: 10rpx;
				margin: 0 auto;
				width: 36rpx;
				height: 6rpx;
				border-radius: 128rpx;
				opacity: 1;
				background: #E61C2C;

			}
		}

		.order_list {
			padding: 20rpx 30rpx;
			overflow: hidden;
			overflow-y: scroll;
			-webkit-overflow-scrolling: touch;

			/* iOS弹性滚动 */
			.order_list_item {
				width: 100%;
				gap: 16rpx;
				margin-bottom: 20rpx;
				border-radius: 16rpx;
				flex-direction: row;
				padding: 30rpx 20rpx;
				opacity: 1;
				background: #ffffff;

				// 商品图片样式
				.order_goods_img {
					width: 88rpx;
					height: 88rpx;
					border-radius: 12rpx;
					margin-right: 10rpx;
					object-fit: cover; // 保持图片比例
				}

				.order_goods_info {
					width: 60%;
					line-height: 2;

					.goods_title {
						font-size: 28rpx;
						color: #212121;

						.color1 {
							color: #E61C2C;
						}
					}

					.goods_tips {
						color: #999999;
						font-size: 22rpx;
					}

				}

				.order_right_btn {
					justify-content: flex-end;

					.btns {
						width: 112rpx;
						height: 44rpx;
						line-height: 44rpx;
						font-size: 24rpx;
						border-radius: 218rpx;
						text-align: center;

					}

					.btn1 {
						color: #9C5B1F;
						background: linear-gradient(90deg, #ffd6b5 0%, #ffc085 100%);
					}

					.btn2 {
						background: #f2f2f2;
						color: #999999;
					}

				}

			}
		}
	}
</style>