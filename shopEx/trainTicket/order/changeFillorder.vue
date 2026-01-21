<template>
	<view class="to_login">
		<!-- 头部信息 -->
		<view class="info_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img1.png'" mode="widthFix" class="top_img" @click="onBack"></image>
			<view class="header_title flex">
				<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode=""></image>
				<text class="flex">填写订单</text>
			</view>
		</view>
		<view class="ticket_info" :style="'margin-top:'+(headHeigth+44)+'px;height:calc(100vh - '+(headHeigth+44+bottomGeight)+'px);'">
			<!-- 车票信息 -->
			<view class="info_item">
				<view class="item_title flex">09月12日周四出发</view>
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
				<view class="votes_info flex">
					<text class="flex">T55</text>
					<text class="flex">硬卧</text>
					<text class="flex">￥553</text>
				</view>
			</view>
			<!-- 乘客信息 -->
			<view class="info_item">
				<view class="pas_senger">
					<view class="pas_item flex" v-for="(item,index) in 2" :key="index">
						<view class="pas_item_right">
							<view class="right_line1 flex">
								<text class="flex">张三</text>
								<text class="flex">成人票</text>
							</view>
							<view class="right_line2 flex">
								<text class="flex">身份证</text>
								<text class="flex">610121199812316452</text>
							</view>
						</view>
						<view class="pas_item_left flex">
							<view>二等座</view>
							<view>￥553</view>
							<image :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode=""></image>
							<!-- <image :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode=""></image> -->
						</view>
					</view>
				</view>
			</view>
			<!-- 选铺服务 -->
			<view class="info_item">
				<view class="shop_service flex">
					<text>选铺服务</text>
					<text>1/2</text>
				</view>
				<view class="shop_service_ins">
					若剩余铺位无法满足您的需求，系统将自动为您分配铺位。
				</view>
				<view class="spread_box">
					<view class="choose_spr flex">
						<text class="spr_left">上铺</text>
						<view class="spr_right flex">
							<image :src="imgUrl + '/upload/train_ticket/icon_18.png'" mode=""></image>
							<text class="flex">10</text>
							<image :src="imgUrl + '/upload/train_ticket/icon_19.png'" mode=""></image>
						</view>
					</view>
					<view class="choose_spr flex">
						<text class="spr_left">中铺</text>
						<view class="spr_right flex">
							<image :src="imgUrl + '/upload/train_ticket/icon_18.png'" mode=""></image>
							<text class="flex">10</text>
							<image :src="imgUrl + '/upload/train_ticket/icon_19.png'" mode=""></image>
						</view>
					</view>
					<view class="choose_spr flex">
						<text class="spr_left">下铺</text>
						<view class="spr_right flex">
							<image :src="imgUrl + '/upload/train_ticket/icon_18.png'" mode=""></image>
							<text class="flex">10</text>
							<image :src="imgUrl + '/upload/train_ticket/icon_19.png'" mode=""></image>
						</view>
					</view>
				</view>
			</view>
			
			<!-- 在线选座 -->
			<view class="info_item">
				<view class="shop_service flex">
					<text>在线选座</text>
					<text>1/2</text>
				</view>
				<view class="seat_box flex">
					<text class="flex">窗</text>
					<image v-if="seatAct != 0" :src="imgUrl + '/upload/train_ticket/seat_A.png'" mode="" @click="onSeat(0)"></image>
					<image v-if="seatAct == 0" :src="imgUrl + '/upload/train_ticket/seat_act_A.png'" mode="" ></image>
					<image v-if="seatAct != 1" :src="imgUrl + '/upload/train_ticket/seat_B.png'" mode="" @click="onSeat(1)"></image>
					<image v-if="seatAct == 1" :src="imgUrl + '/upload/train_ticket/seat_act_B.png'" mode="" ></image>
					<image v-if="seatAct != 2" :src="imgUrl + '/upload/train_ticket/seat_C.png'" mode="" @click="onSeat(2)"></image>
					<image v-if="seatAct == 2" :src="imgUrl + '/upload/train_ticket/seat_act_C.png'" mode="" ></image>
					<text class="flex">过道</text>
					<image v-if="seatAct != 3" :src="imgUrl + '/upload/train_ticket/seat_D.png'" mode="" @click="onSeat(3)"></image>
					<image v-if="seatAct == 3" :src="imgUrl + '/upload/train_ticket/seat_act_D.png'" mode="" ></image>
					<image v-if="seatAct != 4" :src="imgUrl + '/upload/train_ticket/seat_F.png'" mode="" @click="onSeat(4)"></image>
					<image v-if="seatAct == 4" :src="imgUrl + '/upload/train_ticket/seat_act_F.png'" mode="" ></image>
					<text class="flex">窗</text>
				</view>
				<view class="shop_service_ins" style="margin-bottom: 0rpx !important;">
					若剩余铺位无法满足您的需求，系统将自动为您分配铺位。
				</view>
			</view>
			
			
			<view class="info_item notice_box">
				<view class="flex notice_box_line1">
					<text>改签预订须知</text>
					<text>查看详情></text>
				</view>
			</view>
		</view>
		<view class="bottom_bpox">
			<view class="prompt_box flex">
				高价更改低价票，差额部分按照现行退票规则收取手续费，具体收费明细请查看改签预订须知。
			</view>
			<view class="the_btn flex" @click="goOrderdetail">
				<text class="flex">下一步</text>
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
			
			uni.createSelectorQuery().select('.bottom_bpox').boundingClientRect(data => {
				this.bottomGeight = data.height
				console.log(data)
			}).exec()
		},
		methods: {
			goOrderdetail(){
				uni.navigateTo({
					url:'/shopEx/trainTicket/order/changeOrderdetail'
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
		.bottom_bpox{
			position: fixed;
			z-index: 2;
			bottom: 0;
			left: 0;
			width: 100%;
		}
		.prompt_box{
			width: 100%;
			height: 100rpx;
			opacity: 1;
			background: #fffaeb;
			font-size: 26rpx;
			color: #ff8812;
			padding: 0 30rpx;
		}
		.the_btn{
			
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
			}
			.votes_info{
				color: #999999;
				font-size: 26rpx;
				text:nth-child(2){
					padding: 0 40rpx;
				}
			}
			
			.info_title{
				color: #212121;
				font-size: 30rpx;
				font-weight: bold;
				margin-bottom: 32rpx;
			}
			.pas_senger{
				.pas_item:nth-last-child(1){
					border-bottom: 0rpx !important;
					padding-bottom: 0rpx !important;
					margin-bottom: 0rpx !important;
				}
				.pas_item{
					border-bottom: 2rpx solid #F7F7F7;
					padding-bottom: 24rpx;
					margin-bottom: 24rpx;
					justify-content: space-between;
					image{
						width: 36rpx;
						height: 36rpx;
						margin-right: 20rpx;
					}
					.pas_item_left{
						view:nth-child(2){
							margin: 0 20rpx;
						}
					}
					.pas_item_right{
						.right_line1{
							margin-bottom: 22rpx;
							text:nth-child(1){
								color: #212121;
								font-size: 28rpx;
								font-weight: bold;
								margin-right: 12rpx;
							}
							text:nth-child(2){
								width: 82rpx;
								height: 32rpx;
								border-radius: 4rpx;
								opacity: 1;
								border: 1.4rpx solid #eeeeee;
								color: #999999;
								font-size: 22rpx;
								justify-content: center;
							}
						}
						.right_line2{
							color: #999999;
							font-size: 26rpx;
							text:nth-child(1){
								margin-right: 20rpx;
							}
						}
					}
					
				}
				
			}
			.add_pas{
				width: 100%;
				justify-content: center;
				image{
					width: 32rpx;
					height: 32rpx;
					margin-right: 10rpx;
				}
				text{
					color: #016ff7;
					font-size: 30rpx;
					font-weight: 500;
				}
			}
			.contact_form{
				.form_left{
					margin-right: 44rpx;
					color: #212121;
					font-size: 28rpx;
					text:nth-child(2){
						color:#E61C2C;
					}
				}
				.form_right{}
			}
			.shop_service{
				justify-content: space-between;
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
			.shop_service_ins{
				 color: #999999;
				 font-size: 22rpx;
				 margin: 20rpx 0 30rpx 0;
			}
			.spread_box{
				.choose_spr:nth-last-child(1){
					margin-bottom: 0rpx !important;
				}
				.choose_spr{
					justify-content: space-between;
					margin-bottom: 30rpx;
					.spr_left{
						color: #212121;
						font-size: 28rpx;
					}
					.spr_right{
						text{
							width: 86rpx;
							height: 48rpx;
							opacity: 1;
							border: 1rpx solid #eeeeee;
							color: #212121;
							font-size: 28rpx;
							justify-content: center;
						}
						image{
							width: 48rpx;
							height: 48rpx;
						}
					}
				}
				
			}
			
			.seat_box{
				justify-content: space-around;
				margin-top: 26rpx;
				image{
					width: 56rpx;
					height: 56rpx;
				}
			}
		}
	
	}

</style>
