<template>
	<view class="to_login">
		<!-- 头部信息 -->
		<view class="info_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img1.png'" mode="widthFix" class="top_img"></image>
			<view class="header_title flex">
				<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
				<text class="flex">选择坐席</text>
			</view>
		</view>
		<view class="ticket_info" :style="'margin-top:'+(headHeigth+44)+'px;height:calc(100vh - '+(headHeigth+44+bottomGeight)+'px);'">
			<!-- 车票信息 -->
			<view class="info_item">
				<view class="item_line1 flex">
					<view class="flex line_view">
						<text class="text_time">06:17</text>
						<view class="flex">
							<image :src="imgUrl + '/upload/train_ticket/icon_2.png'" mode=""></image>
							<text class="text_name">上海虹桥站</text>
						</view>
					</view>
					<view class="flex line_view line_time" @click="goPage">
						<text>06时55分</text>
						<image :src="imgUrl + '/upload/train_ticket/icon_T.png'" mode=""></image>
						<text>G102</text>
					</view>
					<view class="flex line_view">
						<text class="text_time">13:12</text>
						<view class="flex">
							<image :src="imgUrl + '/upload/train_ticket/icon_3.png'" mode=""></image>
							<text class="text_name">北京南站</text>
						</view>
					</view>
				</view>
				<view class="item_line2">
					<view class="line2_view flex">
						<view class="view_1">无座</view>
						<view class="flex view_2">
							<text>￥</text>
							<text>398</text>
						</view>
						<view class="view_3 color1">有票</view>
						<view class="view_4 flex" @click="onFillorder">改签</view>
					</view>
					<view class="line2_view flex">
						<view class="view_1">二等座</view>
						<view class="flex view_2">
							<text>￥</text>
							<text>398</text>
						</view>
						<view class="view_3 color1">有票</view>
						<view class="view_4 flex">改签</view>
					</view>
					<view class="line2_view flex">
						<view class="view_1">一等座</view>
						<view class="flex view_2">
							<text>￥</text>
							<text>398</text>
						</view>
						<view class="view_3 color1">有票</view>
						<view class="view_4 flex">改签</view>
					</view>
					<view class="line2_view flex">
						<view class="view_1">商务座</view>
						<view class="flex view_2">
							<text>￥</text>
							<text>398</text>
						</view>
						<view class="view_3 color1">有票</view>
						<view class="view_4 flex">改签</view>
					</view>
				</view>
				
			</view>
			
			<view class="same_box notice_box">
				<view class="flex notice_box_line1">
					<text>改签预订须知</text>
					<text>查看详情></text>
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
				headHeigth:'',
				bottomGeight:'',
				seatAct:0
				
			}
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.header_title').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
			
			uni.createSelectorQuery().select('.the_btn').boundingClientRect(data => {
				this.bottomGeight = data.height
				console.log(data)
			}).exec()
		},
		methods: {
			// 点击改签按钮
			onFillorder(){
				uni.navigateTo({
					url:'/shopEx/trainTicket/order/changeFillorder'
				})
			},
			onAddpress(){
				uni.navigateTo({
					url:'/shopEx/trainTicket/index/passengerList'
				})
			},
			onSeat(index){
				this.seatAct = index
			},
			onBack(){
				console.log('00000000');
				uni.navigateBack()
			},
		}
	}
</script>

<style lang="scss" scoped>
	.flex{
		display: flex;
		align-items: center;
	}
	.color1{ color: #212121;}
	.color1{ color: #999999;}
	.to_login{
		.info_header{
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			color: #fff;
			.header_title{
				position: relative;
				z-index: 1;
				font-size: 36rpx;
				padding: 24rpx 20rpx;
				image{
					width: 40rpx;
					height: 40rpx;
				}
				text{
					margin: auto;
				}
			}
			.top_img{
				position: absolute;
				top: 0;
				left: 0;
				width: 100%;
				z-index: 0;
			}
		}
		.the_btn{
			position: fixed;
			z-index: 2;
			bottom: 0;
			left: 0;
			width: 100%;
			height: 120rpx;
			opacity: 1;
			background: #fbfdff;
			backdrop-filter: blur(0);
			text{
				color: #ffffff;
				font-size: 30rpx;
				width: 100%;
				height: 90rpx;
				justify-content: center;
				border-radius: 382rpx;
				opacity: 1;
				padding: 16rpx 30rpx;
				background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
			}
		}
		.ticket_info{
			padding: 30rpx 30rpx;
			position: relative;
			z-index: 1;
			overflow: hidden;
			overflow-y: scroll;
			-webkit-overflow-scrolling: touch; /* iOS弹性滚动 */
			.info_item{
				width: 100%;
				border-radius: 16rpx;
				opacity: 1;
				background: #ffffff;
				margin-bottom: 20rpx;
				padding: 30rpx 20rpx;
				.item_title{
					width: 242rpx;
					height: 44rpx;
					border-radius: 88rpx;
					opacity: 1;
					background: #f0f8ff;
					color: #016ff7;
					font-size: 24rpx;
					justify-content: center;
					margin-bottom: 20rpx;
				}
				.item_line1{
					justify-content: space-between;
					margin-bottom: 24rpx;
					border-bottom: 2rpx solid #F7F7F7;
					padding-bottom: 20rpx;
					.line_time{
						text{
							 color: #212121 !important;
							 font-size: 22rpx !important;
						}
						image{
							width: 132rpx;
							height: 34.8rpx;
							opacity: 1;
							margin: 8rpx 0;
						}
					}
					image{
						width: 26rpx;
						height: 26rpx;
						margin-right: 4rpx;
					}
					.text_time{
						color: #212121;
						font-size: 36rpx;
						font-weight: bold;
						margin-bottom: 8rpx;
					}
					.text_name{
						color: #212121;
						font-size: 24rpx;
						font-weight: 5010;
					}
					.line_view{
						flex-direction: column;
						justify-content: center;
					}
				}
				
				
				.item_line2{
					.line2_view:nth-last-child(1){
						margin-bottom: 0rpx !important;
					}
					.line2_view{
						width: 100%;
						height: 80rpx;
						border-radius: 8rpx;
						opacity: 1;
						background: #f7f7f7;
						justify-content: space-between;
						padding: 0 20rpx;
						margin-bottom: 16rpx;
						.view_1{
							width: 20%;
							font-size: 28rpx;
							font-weight: 600;
						}
						.view_2{
							color: #ff8812;
							text:nth-child(1){ font-size: 28rpx;}
							text:nth-child(2){ font-size: 36rpx;}
						}
						.view_3{
							font-size: 28rpx;
						}
						.view_4{
							width: 96rpx;
							height: 48rpx;
							border-radius: 8rpx;
							opacity: 1;
							background: #016ff7;
							font-size: 28rpx;
							color: #fff;
							justify-content: center;
						}
					}
				}
				
				
				
				
				
				
				
			}
			
			.notice_box{
				width: 100%;
				border-radius: 16rpx;
				opacity: 1;
				background: #ffffff;
				padding: 30rpx 20rpx;
				.notice_box_line1{
					justify-content: space-between;
					text:nth-child(1){
						color: #212121;
						font-size: 28rpx;
						font-weight: 600;
					}
					text:nth-child(2){
						color: #016ff7;
						font-size: 24rpx;
					}
				}
			}
			.coupon_box{
				justify-content: space-between;
				color: #212121;
				font-size: 28rpx;
				.coupon_left{
					
				}
				.coupon_right{
					image{
						width: 14rpx;
						height: 24rpx;
						margin-left: 16rpx;
					}
				}
			}
			
		}
	
	}

</style>
