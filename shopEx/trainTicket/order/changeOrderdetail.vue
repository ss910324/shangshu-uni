<template>
	<view class="to_login">
		<!-- 头部信息 -->
		<view class="info_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img1.png'" mode="widthFix" class="top_img" @click="onBack">
			</image>
			<view class="header_title flex">
				<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode=""></image>
				<text class="flex">订单详情</text>
			</view>
		</view>
		<view class="ticket_info"
			:style="'margin-top:'+(headHeigth+44)+'px;height:calc(100vh - '+(headHeigth+44+bottomGeight)+'px);'">
			<!-- 订单状态-占座中 -->
			<view class="order_status flex" style="display: none;">
				<view class="flex status_left">
					<image :src="imgUrl + '/upload/train_ticket/order/icon_1.png'" mode="" class="img_left"></image>
					<view class="status_cen flex">
						<text class="flex">改签占座中8%</text>
						<text class="flex">正在马不停蹄为您占座中，请稍后片刻</text>
					</view>
				</view>
				<image :src="imgUrl + '/upload/train_ticket/order/icon_2.png'" mode="" class="img_right"></image>
			</view>
			<!-- 订单状态-占位成功 -->
			<view class="flex placeholder_box">
				<image :src="imgUrl + '/upload/train_ticket/order/icon_3.png'" mode="" class="img_left"></image>
				<view class="flex status_left">
					<view class="status_cen flex">
						<text class="flex text_1">占位成功</text>
						<view class="status_right">
							<text>支付剩余</text>
							<text>09分59秒</text>
						</view>
					</view>
					<view class="view_right">
						坐席锁定成功，请在10分钟内完成改签，若有差价将原路退回，预计1-15个工作日到账
					</view>
				</view>
				
				<!-- <image :src="imgUrl + '/upload/train_ticket/order/icon_2.png'" mode="" class="img_right"></image> -->
			</view>
			
			
			<view class="ticket_list">
				<view class="list_item">
					<view class="item_line1 flex">
						<view class="flex line_view">
							<text class="text_time">06:17</text>
							<view class="flex">
								<image :src="imgUrl + '/upload/train_ticket/icon_2.png'" mode=""></image>
								<text class="text_name">上海虹桥站</text>
							</view>
						</view>
						<view class="flex line_view line_time">
							<text>06时55分</text>
							<image :src="imgUrl + '/upload/train_ticket/icon_f.png'" mode=""></image>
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
					<view class="item_line2 flex">发车时间：2025-09-12  06:17</view>
					<!-- 乘客列表 -->
					<view class="pass_list">
						<view class="pass_list_item" v-for="(item,index) in 2" :key="index">
							<view class="item_1 flex">
								<view class="item_1_left flex">
									<text class="flex">张三</text>
									<text class="flex">成人票</text>
								</view>
								<view class="item_1_right">身份证 6101*********523</view>
							</view>
							<view class="item_2 flex">
								<text class="flex">二等座</text>
								<text class="flex">15车厢</text>
								<text class="flex">18C座</text>
							</view>
						</view>
					</view>
					<view class="item_bottom_status flex">
						<view class="bottom_left">占位中</view>
						<view class="bottom_right flex">
							<text class="flex">改签</text>
							<text class="flex" @click="onRefund">退票</text>
						</view>
					</view>
				</view>
			</view>
			<!-- 费用详情 -->
			<view class="same_box cost_details">
				<view class="cost_title">费用详情</view>
				<view class="cost_line1 flex">
					<view>
						<text class="color1">退票费</text>
						<text class="color2">(退票费率0%)</text>
					</view>
					<view class="color3">￥6</view>
				</view>
				<view class="cost_line2 flex">
					<view>待支付</view>
					<view class="color3">￥2646</view>
				</view>
			</view>
			
			<!-- 选择支付方式 -->
			<view class="pay_ment same_box">
				<view class="cost_title">选择支付方式</view>
				<view class="pay_ment_view flex">
					<view class="flex ment_left">
						<image :src="imgUrl + '/upload/train_ticket/order/icon_W.png'" mode=""></image>
						<text>微信支付</text>
					</view>
					<view class="ment_right">
						<image v-if="payTypes == 0" :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode=""></image>
						<image v-else :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode="" @click="onChoosepay(0)"></image>
					</view>
				</view>
				<view class="pay_ment_view flex">
					<view class="flex ment_left">
						<image :src="imgUrl + '/upload/train_ticket/order/icon_Q.png'" mode=""></image>
						<view class="flex left_cent">
							<text class="color1">健康金支付</text>
							<view class="flex balance">
								<text class="color2">可用余额：</text>
								<text class="color3">120</text>
							</view>
						</view>
					</view>
					<view class="ment_right">
						<image v-if="payTypes == 1" :src="imgUrl + '/upload/train_ticket/icon_act_9.png'" mode=""></image>
						<image v-else :src="imgUrl + '/upload/train_ticket/icon_9.png'" mode="" @click="onChoosepay(1)"></image>
					</view>
				</view>
			</view>
		</view>
		<!-- 支付按钮 -->
		<view class="the_btn flex">
			<view class="flex">
				<text class="flex">取消改签</text>
				<text class="flex">立即支付</text>
			</view>
		</view>
		
		<!-- 提示框 -->
		<view class="prompt_box flex" v-if="tostShow == true">
			<view class="center_box flex">
				<view class="flex">温馨提示</view>
				<view class="flex">一天内3次申请车票成功后取消订单(包含无座车票或不符合选铺需求车票时取消5次计为取消1次)，当日将不能在12306继续购票。</view>
				<view class="flex">
					<text class="flex color2" @click="onTostclick(0)">取消</text>
					<text class="flex color3" @click="onTostclick(1)">确定</text>
				</view>
			</view>
		</view>
		<!-- 退票说明 -->
		<uni-popup ref="popup" type="bottom" border-radius="10px 10px 0 0">
			<view class="popup_box">
				<view class="box_title flex">
					<text></text>
					<text>退票说明</text>
					<image :src="imgUrl + '/upload/train_ticket/order/icon_close.png'" @click="onClose"></image>
				</view>
				<view class="white_box">
					<view class="view_box flex">
						<text>车票</text>
						<text>￥6</text>
					</view>
					<view class="view_box flex">
						<text>预计手续费(铁路局收取)</text>
						<text>￥2</text>
					</view>
					<view class="table_box">
						<view class="table_box_item flex bg1">
							<text class="flex">申请退票距发车时间</text>
							<text class="flex">退票手续费</text>
						</view>
						<view class="table_box_item flex">
							<text class="flex">退票时间>8天</text>
							<text class="flex">免费</text>
						</view>
						<view class="table_box_item flex bg2">
							<text class="flex">48小时{{'<'}}退票时间{{'<'}}8天</text>
							<text class="flex">票价5%</text>
							<view class="current_box flex">
								<view>当前</view>
								<image :src="imgUrl + '/upload/train_ticket/order/icon_cur.png'" @click="onClose"></image>
							</view>
						</view>
						<view class="table_box_item flex">
							<text class="flex">24小时{{'<'}}退票时间{{'<'}}48小时</text>
							<text class="flex">票价10%</text>
						</view>
						<view class="table_box_item flex">
							<text class="flex">退票时间{{'<'}}24小时</text>
							<text class="flex">票价20%</text>
						</view>
					</view>
				</view>
				<view class="white_box ref_instruc">
					<view class="ref_title flex">
						<view class="color5">退改说明</view>
						<view class="color4">查看详情></view>
					</view>
					<view class="view_text">
						· 退票手续费及最终退款金额以铁路部门实退为准。
					</view>
					<view class="view_text">
						· 如您已在车站办理退票业务，无需重复操作，退款会在15个工作日内自动退回。
					</view>
					<view class="view_text">
						· 如果已经取出报销凭证，请在退票之日起180天内交回车站窗口，退款将在交回报销凭证后7个工作内原路退回。
					</view>
				</view>
				<view class="the_btn2 flex page_btn">
					<view class="flex">
						<view class="flex_left flex">
							<text class="color1">预计退款金额</text>
							<text class="color3">￥</text>
							<text class="color3">1230</text>
						</view>
						<view class="flex btn_box">
							<text class="flex pay_btn">确认退票</text>
						</view>
					</view>
				</view>
			</view>
		</uni-popup>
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
				headHeigth: '',
				bottomGeight: '',
				tostShow:false,
				payTypes:0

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
		onShow() {
			
		},
		methods: {
			onRefund(){
				this.$refs.popup.open()
			},
			onTostclick(){
				this.tostShow = !this.tostShow
			},
			// 选择支付类型
			onChoosepay(index){
				this.payTypes = index
			},
			onAddpress() {
				uni.navigateTo({
					url: '/shopEx/trainTicket/index/addpassengers'
				})
			},
			onSeat(index) {
				this.seatAct = index
			},
			onBack() {
				uni.navigateBack()
			},
		}
	}
</script>

<style lang="scss" scoped>
	.flex {
		display: flex;
		align-items: center;
	}

	.color1{color: #333333;}
	.color2{color: #999999;}
	.color3{color: #FF8812;}
	.color4{color: #016FF7;}
	.color5{color: #212121;}
	.to_login {
		.info_header {
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			color: #fff;

			.header_title {
				position: relative;
				z-index: 1;
				font-size: 36rpx;
				padding: 24rpx 20rpx;

				image {
					width: 40rpx;
					height: 40rpx;
				}

				text {
					margin: auto;
				}
			}

			.top_img {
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
			padding: 0 30rpx;
			view{
				justify-content: space-between;
				color: #ffffff;
				font-size: 30rpx;
				border-radius: 382rpx;
				opacity: 1;
				padding: 16rpx 0;
				width: 100%;
				text{
					width: 48%;
					height: 90rpx;
					border-radius: 104rpx;
					opacity: 1;
					justify-content: center;
				}
				text:nth-child(1){
					background: #ebebeb;
					color: #666666 !important;
				}
				text:nth-child(2){
					
					background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
				}
			}
		}
		.ins_tructions{
			padding: 22rpx 0;
			color: #999999;
			font-size: 24rpx;
			image{
				width: 28rpx;
				height: 28rpx;
				margin-right: 10rpx;
			}
		}
		.same_box{
			position: relative;
			z-index: 1;
			width: 100%;
			border-radius: 16rpx;
			opacity: 1;
			background: #ffffff;
			padding: 30rpx 20rpx 0;
			margin-bottom: 20rpx;
		}
		.ticket_info{
			padding: 30rpx;
			overflow: hidden;
			overflow-y: scroll;
			-webkit-overflow-scrolling: touch; /* iOS弹性滚动 */
			position: relative;
			z-index: 1;
			.placeholder_box{
				justify-content: space-between;
				.img_left{
					width: 84rpx;
					height: 84rpx;
					margin-right: 16rpx;
				}
				.status_left{
					flex-direction: column;
					width: 85%;
					align-items: flex-start !important;
					.status_cen{
						width: 100%;
						justify-content: space-between;
						margin-bottom: 16rpx;
						.text_1{
							color: #ffffff;
							font-size: 36rpx;
							font-weight: bold;
						}
						.status_right{
							color: #ffffff;
							text:nth-child(1){ font-size: 24rpx;}
							text:nth-child(2){ font-size: 32rpx;}
						}
					}
					
				}
				
				.view_right{
					color: #ffffff;
					font-size: 24rpx
				}
			}
			.order_status{
				justify-content: space-between;
				.status_left{
					.img_left{
						width: 84rpx;
						height: 84rpx;
						margin-right: 16rpx;
					}
					.status_cen{
						flex-direction: column;
						align-items: flex-start !important;
						text:nth-child(1){
							color: #ffffff;
							font-size: 36rpx;
							font-weight: bold;
							margin-bottom: 24rpx;
						}
						text:nth-child(2){
							color: #ffffff;
							font-size: 24rpx;
						}
					}
				}
				
				.img_right{
					width: 60rpx;
					height: 60rpx;
				}
				.status_right{
					color: #fff;
					text:nth-child(1){ font-size: 24rpx;}
					text:nth-child(2){ font-size: 32rpx;}
				}
			}
			.ticket_list{
				margin-top: 30rpx;
				
				.list_item{
					width: 100%;
					min-height: 190rpx;
					border-radius: 16rpx;
					opacity: 1;
					background: #ffffff;
					margin-bottom: 20rpx;
					padding: 30rpx 20rpx;
					.item_line1{
						justify-content: space-between;
						margin-bottom: 35rpx;
						.line_time{
							text{
								 color: #212121 !important;
								 font-size: 22rpx !important;
							}
							image{
								width: 120.01rpx;
								height: 4rpx;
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
						color: #212121;
						font-size: 24rpx;
						padding: 0 0 36rpx 0;
						border-bottom: 2rpx solid #F7F7F7;
					}
				}
				
				.pass_list{
					.pass_list_item{
						margin-top: 38rpx;
						.item_1{
							justify-content: space-between;
							.item_1_left{
								text:nth-child(1){
									color: #212121;
									font-size: 28rpx;
									font-weight: bold;
									margin-right: 12rpx;
								}
								text:nth-child(2){
									justify-content: center;
									width: 82rpx;
									height: 32rpx;
									border-radius: 4rpx;
									opacity: 1;
									border: 1.4rpx solid #eeeeee;
									color: #999999;
									font-size: 22rpx;
								}
							}
							.item_1_right{
								color: #212121;
								font-size: 26rpx;
							}
						}
						
						.item_2{
							color: #ff8812;
							font-size: 26rpx;
							padding-top: 24rpx;
							text{
								margin-right: 20rpx;
							}
						}
					}
				}
				.item_bottom_status{
					justify-content: space-between;
					margin-top: 26rpx;
					.bottom_left{
						color: #016ff7;
						font-size: 26rpx;
					}
					.bottom_right{
						text{
							width: 80rpx;
							height: 44rpx;
							border-radius: 4rpx;
							opacity: 1;
							background: #eeeeee;
							color: #999999;
							font-size: 26rpx;
							justify-content: center;
							margin-left: 20rpx;
						}
					}
				}
			}
			
			.cost_details{
				.cost_title{
					color: #212121;
					font-size: 30rpx;
					font-weight: bold;
				}
				.color1{color: #333333;}
				.color2{color: #999999;}
				.color3{color: #FF8812;}
				view{
					// padding: 30rpx 0;
					justify-content: space-between;
					font-size: 30rpx;
				}
				.cost_line1{
					border-bottom: 2rpx solid #F7F7F7;
					padding: 30rpx 0;
				}
				.cost_line2{
					padding: 30rpx 0;
				}
			}
			
			.pay_ment{
				.pay_ment_view:nth-last-child(1){
					border-bottom: 0 !important;
				}
				.pay_ment_view{
					padding: 30rpx 0;
					justify-content: space-between;
					font-size: 30rpx;
					border-bottom: 2rpx solid #F7F7F7;
					.color1{color: #333333;}
					.color2{color: #999999;}
					.color3{color: #FF8812;}
					.ment_left{
						
						image{
							width: 44rpx;
							height: 44rpx;
							margin-right: 18rpx;
						}
						.left_cent{
							flex-direction: column;
							align-items: flex-start !important;
							.balance{
								font-size: 24rpx;
								padding-top: 18rpx;
							}
						}
					}
					
					.ment_right{
						image{
							width: 36rpx;
							height: 36rpx;
						}
						opacity: 1;
					}
				}
			}
			
			
		}
		
		
		.popup_box{
			width: 100%;
			border-radius: 24rpx 24rpx 0 0;
			opacity: 1;
			background: #f7f7f7;
			padding: 32rpx 30rpx;
			.view_box{
				width: 100%;
				justify-content: space-between;
				font-size: 28rpx;
				color: #212121;
				margin-bottom: 25rpx;
			}
			.popup_cont{
				// -webkit-overflow-scrolling: touch; /* iOS弹性滚动 */
				// overflow-y: scroll;
				// max-height: 50vh;
				margin-bottom: 36rpx;
			}
			.font_1{
				font-size: 30rpx;
				font-weight: bold;
			}
			.font_2{
				font-size: 28rpx;
				font-weight: 500;
			}
			.font_color_1{
				color: #212121;
			}
			.font_color_2{
				color: #FF8812;
			}
			.box_title{
				justify-content: space-between;
				
				font-size: 28rpx;
				color: #212121;
				margin-bottom: 42rpx;
				text:nth-child(2){
					font-size: 30rpx !important;
					font-weight: bold;
				}
				image{
					width: 40rpx;
					height: 40rpx;
				}
			}
			.white_box{
				width: 100%;
				border-radius: 16rpx;
				opacity: 1;
				background: #ffffff;
				padding: 30rpx 20rpx;
				margin-bottom: 20rpx;
				.table_box{
					width: 100%;
					// border-radius: 8rpx 0 0 0;
					.bg1{background: #f7f7f7;}
					.bg2{background: #fff0e0;}
					.table_box_item{
						width: 100%;
						position: relative;
						.current_box{
							font-size: 26rpx;
							color: #ff8812;
							position: absolute;
							right: 0;
							image{
								width: 18rpx;
								height: 64rpx;
								margin-left: 10rpx;
							}
						}
						text{
							width: 50%;
							height: 64rpx;
							opacity: 1;
							border: 2rpx solid #eeeeee;
							box-sizing: border-box;
							padding-left: 20rpx;
							color: #212121;
							font-size: 26rpx;
						}
					}
				}
			}
			.ref_instruc{
				margin-bottom: 120rpx;
				.ref_title{
					justify-content: space-between;
					view:nth-child(1){ font-size: 28rpx; font-weight: bold;}
					view:nth-child(2){ font-size: 24rpx;}
				}
				.view_text{
					font-size: 24rpx;
					color: #212121;
					padding-top: 30rpx;
				}
			}
			.the_btn2{
				position: fixed;
				z-index: 2;
				bottom: 0;
				left: 0;
				width: 100%;
				height: 120rpx;
				opacity: 1;
				background: #fbfdff;
				backdrop-filter: blur(0);
				padding: 0 30rpx;
				view{
					justify-content: space-between;
					color: #ffffff;
					font-size: 30rpx;
					border-radius: 382rpx;
					opacity: 1;
					padding: 16rpx 0;
					width: 100%;
					.flex_left{
						width: 45%;
						font-size: 28rpx;
						text:nth-child(3){
							font-size: 52rpx;
						}
					}
					.btn_box{
						width: 45%;
						.btn_box_view{
							width: 20%;
						}
						image{
							width: 20rpx;
							height: 20rpx;
						}
					}
					
					.pay_btn{
						width: 100%;
						height: 90rpx;
						border-radius: 104rpx;
						opacity: 1;
						justify-content: center;
						background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
					}
				}
			}
			
		}
		.prompt_box{
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			z-index: 2;
			background-color: rgba(0, 0, 0, 0.5);
			justify-content: center;
			padding: 0 68rpx;
			.center_box{
				width: 100%;
				opacity: 1;
				background: rgb(255, 255, 255);
				flex-direction: column;
				border-radius: 16rpx;
				view:nth-child(1){
					width: 100%;
					color: #212121;
					font-size: 32rpx;
					font-weight: bold;
					padding: 32rpx 0 22rpx 0;
					justify-content: center;
				}
				view:nth-child(2){
					width: 100%;
					color: #666666;
					font-size: 28rpx;
					padding: 0 44rpx;
					margin-bottom: 10rpx;
				}
				view:nth-child(3){
					width: 100%;
					border-top: 2rpx solid #F2F2F2;
					text:nth-child(1){
						border-right: 2rpx solid #F2F2F2;
					}
					text{
						width: 50%;
						height: 100rpx;
						justify-content: center;
					}
				}
			}
		}
	}
</style>