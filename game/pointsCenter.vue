<template>
	<!-- 积分中心 -->
	<view class="points_center">
		<image :src="imgUrl + '/images/game/icon_j_1.png'" mode="widthFix" class="image_bg"></image>
		<!-- 头部信息 -->
		<view class="task_header flex"
			:style="{ paddingTop: '44px', backgroundColor: headerBgColor, transition: 'background-color 0.3s ease' }">
			<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
			<view class="header_text flex">积分中心</view>
		</view>
		<view :style="'padding-top:' + headHeigth + 'px;position: relative;z-index: 2;'">
			<!-- 剩余积分 -->
			<view class="remaining_points flex">
				<view class="flex points_left">
					<text class="flex text_1">剩余积分</text>
					<view class="flex points_view">
						<image :src="imgUrl + '/images/game/icon_j_6.png'" mode=""></image>
						<text class="flex text_2">1008</text>
					</view>
				</view>
				<view class="points_btn flex">兑换</view>
			</view>
			<!-- tab切换 -->
			<view class="points_tab flex">
				<text class="flex" v-for="(item,index) in tabList" :key="index" :class="act == index?'active':''" @click.stop="onChange(index)">
					{{item}}
				</text>
			</view>
			<view class="tab_item" v-if="act == 0">
				<view class="letto_box">
					<view class="flex line_1">
						<text class="flex line_left_text">超级大乐透 第25137期 12-01周一</text>
						<text class="flex line_right_text">每周一、三、六开奖</text>
					</view>
					<view class="letto_list flex">
						<view class="list_item flex" v-for="(item,index) in 7" :key="index" :style="'background-image: url(' + imgUrl + '/images/game/icon_j_3.png);'">
							1
						</view>
					</view>
				</view>
				<!-- 我的彩票 -->
				<view class="my_ticket flex">
					<image :src="imgUrl + '/images/game/icon_23.png'"  mode="" class="top_img"></image>
					<view class="ticket_box flex">
						<view class="flex">
							<image :src="imgUrl + '/images/game/icon_21.png'" mode=""></image>
							<text class="flex">待开奖</text>
						</view>
						<view class="flex">
							<image :src="imgUrl + '/images/game/icon_21.png'" mode=""></image>
							<text class="flex">已中奖</text>
						</view>
						<view class="flex">
							<image :src="imgUrl + '/images/game/icon_21.png'" mode=""></image>
							<text class="flex">未中奖</text>
						</view>
					</view>
				</view>
				<!-- 兑换列表 -->
				<view class="exchange_list flex">
					<view class="list_item" v-for="(item,index) in 10" :key="index">
						<image :src="imgUrl + '/images/game/icon_j_2.png'" mode="" class="top_img"></image>
						<view class="lottery_box flex" :style="'background-image: url(' + imgUrl + '/images/game/icon_j_5.png);'">
							<view class="flex box_text_1">
								<text class="flex">面</text>
								<text class="flex">值</text>
							</view>
							<view class="box_text_2">
								<text>4</text> 元
							</view>
						</view>
						<view class="item_bottom flex">
							<view class="bottom_left flex">
								<image :src="imgUrl + '/images/game/icon_j_6.png'" mode=""></image>
								<text>200</text>
							</view>
							<view class="exchange_btn btn_1 flex">已兑换</view>
							<!-- <view class="exchange_btn btn_2 flex">兑换</view> -->
						</view>
					</view>
				</view>
			</view>
			<view class="tab_item" v-if="act == 1">
				<!-- 优惠券 -->
				<view class="coupon_list">
					<view class="list_item flex">
						<view class="item_left flex" :style="'background-image: url(' + imgUrl + '/images/game/icon_j_7.png);'">
							<view class="flex left_view_1">
								<text class="flex">京</text>
								<text class="flex">东</text>
							</view>
							<view class="flex left_view_2">
								<view>￥<text>10</text></view>
								<view>无门槛</view>
							</view>
						</view>
						<view class="flex item_right">
							<text>京东专用券</text>
							<view class="flex">
								<image :src="imgUrl + '/images/game/icon_j_6.png'"  mode=""></image>
								<text>200</text>
							</view>
						</view>
						<view class="exchange_btn btn_2 flex">兑换</view>
					</view>
				</view>
			</view>
			<view class="tab_item" v-if="act == 2">
				<!-- 积分明细 -->
				<view class="points_list">
					<view class="list_item flex">
						<image :src="imgUrl + '/images/game/icon_img.png'" mode="" class="item_img"></image>
						<view class="flex item_text">
							<text>好友 张三 玩游戏送你</text>
							<text>2025-12-15  12:00:00</text>
						</view>
						<view class="right_box flex">
							<image :src="imgUrl + '/images/game/icon_j_6.png'" mode=""></image>
							<text>+100</text>
						</view>
					</view>
				</view>
			</view>
		</view>
		
	</view>
</template>

<script>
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
				tabList:['积分换彩','积分换券','积分明细'],
				act:2
			}
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'

			uni.createSelectorQuery().select('.task_header').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
		},
		methods: {
			onChange(index){
				this.act = index
			}
		}
	}
</script>

<style lang="scss" scoped>
	.color_1{
		color: #E61C2C;
	}
.points_center{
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
	
	.remaining_points{
		margin-top: 30rpx;
		align-items: flex-end !important;
		padding: 0 40rpx;
		justify-content: space-between;
		margin-bottom: 28rpx;
		.points_left{
			flex-direction: column;
			align-items: flex-start !important;
			.text_1{
				color: #ffffff;
				font-size: 28rpx;
				margin-bottom: 16rpx;
			}
			.points_view{
				image{
					width: 60rpx;
					height: 60rpx;
				}
				.text_2{
					 color: #ffffff;
					 font-size: 80rpx;
					 font-weight: bold;
				}
			}
		}
		
		.points_btn{
			width: 136rpx;
			height: 58rpx;
			border-radius: 144rpx;
			opacity: 1;
			background: #ffffff;
			color: #e61c2c;
			font-size: 28rpx;
			justify-content: center;
			margin-bottom: 20rpx;
		}
	}
	.points_tab{
		justify-content: space-between;
		padding: 0 48rpx;
		width: 100%;
		height: 88rpx;
		opacity: 1;
		background: #ffffff;
		box-shadow: 0 4rpx 8rpx 0 #0000001a;
		color: #212121;
		font-size: 28rpx;
		text{
			position: relative;
		}
		.active:after{
			content: '';
			height: 4rpx; //You can change this if you want smaller/bigger borders
			width: 50%;
			position: absolute;
			bottom:-10rpx;
			left: 0;
			right: 0;
			margin: auto;
			background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
		}
	}
	.tab_item{
		padding: 22rpx 30rpx;
		.letto_box{
			width: 100%;
			min-height: 188rpx;
			border-radius: 16rpx;
			opacity: 1;
			background: #ffffff;
			margin-bottom: 20rpx;
			.line_1{
				justify-content: space-between;
				.line_left_text{
					padding: 14rpx 20rpx;
					border-radius: 16rpx 0 16rpx 0;
					color: #ff8812;
					font-size: 24rpx;
					opacity: 1;
					background: #fff1e6;
				}
				.line_right_text{
					color: #999999;
					font-size: 22rpx;
					padding-right: 20rpx;
				}
			}
			.letto_list{
				padding: 36rpx 20rpx;
				justify-content: space-between;
				.list_item{
					width: 64rpx;
					height: 64rpx;
					background-size: 100% 100%;
					color: #ffffff;
					font-size: 36rpx;
					font-weight: bold;
					justify-content: center;
				}
			}

		}
		.my_ticket{
			width: 100%;
			padding: 30rpx 40rpx;
			height: 204rpx;
			border-radius: 16rpx;
			opacity: 1;
			border: 2rpx solid #ffffff;
			background: linear-gradient(180deg, #ffe8e8 0%, #ffffff 27%);
			flex-direction: column;
			margin-bottom: 20rpx;
			justify-content: center;
			.top_img{
				width: 312rpx;
				height: 28rpx;
			}
			.ticket_box{
				width: 100%;
				justify-content: space-between;
				margin-top: 28rpx;
				view{
					flex-direction: column;
					image{
						width: 48rpx;
						height: 48rpx;
						margin-bottom: 16rpx;
					}
					text{
						color: #666666;
						font-size: 24rpx;
					}
				}
			}
		}
		.exchange_list{
			flex-wrap: wrap;
			.list_item:nth-child(2n){margin-right: 0 !important;}
			.list_item{
				position: relative;
				width: 48.8;
				height: 286rpx;
				border-radius: 16rpx;
				opacity: 1;
				background: #ffffff;
				padding: 0 12rpx;
				margin-right: 18rpx;
				margin-bottom: 20rpx;
				.top_img{
					position: absolute;
					left: 0;
					right: 0;
					width: 200rpx;
					height: 40rpx;
				}
				.lottery_box{
					margin-top: 60rpx;
					width: 312rpx;
					height: 136rpx;
					color: #e61c2c;
					font-size: 24rpx;
					background-size: 100% 100%;
					padding: 0 70rpx 0 30rpx;
					justify-content: space-between;
					.box_text_1{
						flex-direction: column;
						text:nth-child(1){margin-bottom: 15rpx;}
					}
					.box_text_2{
						text{
							font-size: 60rpx !important;
							font-weight: 700;
						}
					}
				}
				.item_bottom{
					justify-content: space-between;
					width: 100%;
					margin-top: 20rpx;
					.bottom_left{
						image{
							width: 36rpx;
							height: 36rpx;
							margin-right: 6rpx;
						}
						color: #383838;
						font-size: 32rpx;
					}
				}
			}
		}
		.exchange_btn{
			width: 120rpx;
			height: 50rpx;
			border-radius: 144rpx;
			opacity: 1;
			font-size: 28rpx;
			color: #ffffff;
			justify-content: center;
		}
		.btn_1{
			background: #cccccc;
		}
		.btn_2{
			background: linear-gradient(270deg, #e62c3b 0%, #f74352 100%);
		}
		.coupon_list{
			.list_item{
				width: 100%;
				padding: 20rpx;
				height: 180rpx;
				border-radius: 12rpx;
				opacity: 1;
				background: #ffffff;
				position: relative;
				.item_left{
					width: 196rpx;
					height: 140rpx;
					color: #e61c2c;
					font-size: 24rpx;
					background-size: 100% 100%;
					padding: 0 20rpx;
					justify-content: space-between;
					.left_view_1{
						flex-direction: column;
						text:nth-child(1){margin-bottom: 10rpx;}
					}
					.left_view_2{
						flex-direction: column;
						text{
							 font-size: 48rpx !important;
							 font-weight: 700;
						}
					}
				}
				
				.item_right{
					flex-direction: column;
					align-items: flex-start !important;
					padding-left: 20rpx;
					padding-bottom: 10rpx;
					height: 100%;
					justify-content: space-between;
					image{
						width: 36rpx;
						height: 36rpx;
						margin-right: 6rpx;
						opacity: 1;
					}
				}
				.exchange_btn{
					position: absolute;
					right: 20rpx;
					bottom: 20rpx;
				}
			}
		}
		.points_list{
			.list_item{
				padding: 20rpx;
				position: relative;
				width: 100%;
				height: 120rpx;
				border-radius: 16rpx;
				opacity: 1;
				background: #ffffff;
				.item_img{
					width: 80rpx;
					height: 80rpx;
					border-radius: 346rpx;
					opacity: 1;
					margin-right: 20rpx;
				}
				.item_text{
					flex-direction: column;
					height: 100%;
					justify-content: space-between;
					align-items: flex-start !important;
					text:nth-child(1){
						color: #212121;
						font-size: 30rpx;
						font-weight: bold;
					}
					text:nth-child(2){
						color: #999999;
						font-size: 24rpx;
					}
				}
				.right_box{
					position: absolute;
					right: 20rpx;
					top:0;
					bottom: 0;
					margin: auto;
					image{
						width: 44rpx;
						height: 44rpx;
						opacity: 1;
					}
					color: #e61c2c;
					font-size: 30rpx;
					font-weight: bold;
				}
			}
		}
		
		
		
		
	}
	
	
	
	
}
</style>