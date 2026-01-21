<template>
	<view class="subsidy_center">
		<!-- 顶部切换 -->
		<view class="sub_top_bar flex mb_20 query_header">
			<text class="flex" v-for="(item,index) in topNav" :key="index" :class="act == index?'top_act':''"
				@click.stop="onTopchange(index)">{{item}}</text>
		</view>
		<!-- 订单列表 -->
		<scroll-view scroll-y="true" class="scroll_view"
			:style="'margin-top:'+(headHeigth+10)+'px;height:calc(100vh - '+(headHeigth+bottomHeight+10)+'px);'">
			<view class="adver_tisement commn_box mb_20">
				<view class="adver_box flex color_2">
					广告位
				</view>
				<view class="subsidy_list flex">
					<view class="list_item flex">
						<text class="color_2 flex">总补贴</text>
						<text class="color_1 flex">9,589.08</text>
					</view>
					<view class="list_item flex">
						<text class="color_2 flex">已补贴</text>
						<text class="color_1 flex">19,589.08</text>
					</view>
					<view class="list_item flex">
						<text class="color_2 flex">未补贴</text>
						<text class="color_1 flex">420.78</text>
					</view>
				</view>
			</view>
			<view class="commn_box order_list">

			</view>
		</scroll-view>
		<view class="bottom_filte">
			<view class="style_1 flex bottom_box">
				<view class="the_left">
					<text class="color_1 flex">+196.95</text>
					<text class="color_3 flex">共2笔订单</text>
				</view>
				<view class="the_btn flex bg_1">
					一键领取
				</view>
				<!-- <view class="the_btn flex bg_2">
					一键领取
				</view> -->
			</view>
			<view class="style_2 flex bottom_box" style="display: none;">
				<view class="the_right flex">
					<text class="flex bg_3 color_1">补贴记录</text>
					<text class="flex bg_2 color_4">暂无可领</text>
				</view>
				
			</view>
		</view>
	</view>
</template>

<script>
	const app = getApp()
	import {
		baseImage
	} from '@/common/imgBaseUrl.js'
	export default {
		data() {
			return {
				baseImage: baseImage,
				topNav: ['绿色消费券补贴', '福利金补贴'],
				act: 0,
				headHeigth: 0,
				bottomHeight: 0,
			}
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			//#ifdef MP-WEIXIN
			uni.createSelectorQuery().select('.query_header').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
			uni.createSelectorQuery().select('.bottom_filte').boundingClientRect(data => {
				this.bottomHeight = data.height
				console.log(data)
			}).exec()
			//#endif
		},
		methods: {
			onTopchange(index) {
				this.act = index
			}
		}
	}
</script>

<style scoped lang="less">
	.color_1 {
		color: #E61C2C;
	}

	.color_2 {
		color: #212121;
	}

	.color_3 {
		color: #999999;
	}
	.color_4 {
		color: #fff;
	}
	.bg_1{background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);}
	.bg_2{background: #cccccc;}
	.bg_3{border: 2rpx solid #e61c2c;}

	.subsidy_center {
		height: 100vh;
		position: relative;

		.mb_20 {
			margin-bottom: 20rpx;
		}

		.sub_top_bar {
			width: 100%;
			height: 100rpx;
			background: #ffffff;
			padding: 0 30rpx;
			justify-content: space-between;
			top: 0;
			position: fixed;

			text {
				width: 336rpx;
				height: 72rpx;
				border-radius: 72rpx;
				opacity: 1;
				background: #f7f7f7;
				justify-content: center;
				color: #212121;
				font-size: 30rpx;
			}
		}

		.top_act {
			background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%) !important;
			color: #ffffff !important;
		}

		.scroll_view {
			padding: 0 30rpx;

			.adver_tisement {
				.adver_box {
					width: 100%;
					height: 232rpx;
					border-radius: 12rpx;
					background: #f7f7f7;
					justify-content: center;
					font-size: 32rpx;
					font-weight: bold;
				}

				.subsidy_list {
					justify-content: space-between;

					.list_item {
						flex-direction: column;
						justify-content: center;

						text:nth-child(1) {
							font-size: 24rpx;
							margin: 30rpx 0 16rpx 0;
						}

						text:nth-child(2) {
							font-size: 40rpx;
							font-weight: bold;
						}
					}
				}

			}

		}

		.commn_box {
			width: 100%;
			padding: 20rpx;
			border-radius: 16rpx;
			opacity: 1;
			background: #ffffff;
			backdrop-filter: blur(62rpx);
		}

		.bottom_filte {
			opacity: 1;
			background: #ffffff;
			border: 2rpx solid #EEEEEE;

			.style_1 {}

			.bottom_box {
				padding: 0 30rpx;
				width: 100%;
				height: 116rpx;
				justify-content: space-between;

				.the_left {
					flex-direction: column;
					align-items: flex-start !important;

					text:nth-child(1) {
						font-size: 44rpx;
						font-weight: bold;
						margin-bottom: 10rpx;
					}

					text:nth-child(2) {
						font-size: 24rpx;
					}
				}

				.the_btn {
					width: 240rpx;
					height: 80rpx;
					border-radius: 98rpx;
					opacity: 1;
					justify-content: center;
					color: #ffffff;
					font-size: 30rpx;
				}
				.the_right{
					width: 100%;
					justify-content: flex-end;
					text{
						width: 178rpx;
						height: 56rpx;
						border-radius: 144rpx;
						justify-content: center;
						margin-left: 20rpx;
					}
				}
			}

		}


	}
</style>