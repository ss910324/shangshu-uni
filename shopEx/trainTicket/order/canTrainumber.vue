<template>
	<view class="query_page">
		<!-- 头部信息 -->
		<view class="query_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img.png'" mode="" class="top_img"></image>
			<view class="header_title flex">
				<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
				<text class="flex">北京-上海</text>
			</view>
			<!-- 日历 -->
			<view class="view_calendar flex">
				<text>前一天</text>
				<view class="calendar_box flex" @click="onOpen">
					<text class="flex">09月11日</text>
					<text class="flex">周三</text>
					<image :src="imgUrl + '/upload/train_ticket/icon_8.png'" mode=""></image>
				</view>
				<text>后一天</text>
			</view>
		</view>
		<view class="content_box" :style="'margin-top:' +headHeigth+'px;margin-bottom:'+bottomHeight+'px;'">
			<view class="ticket_list">
				<view class="list_item" v-for="(item,index) in 10" :key="index" @click="goChooseat(item)">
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
						<view class="flex line_view line_prc">
							<text class="color_1 font_1">￥</text>
							<text class="color_1 font_2">368</text>
							<text class="color_2 font_1">起</text>
						</view>
					</view>
					<view class="item_line2 flex">
						<view class="flex">
							<text>无座：</text>
							<text class="color_1">有票</text>
						</view>
						<view class="flex">
							<text>二等座：</text>
							<text class="color_1">有票</text>
						</view>
						<view class="flex">
							<text>一等座：</text>
							<text class="color_2">无</text>
						</view>
						<view class="flex">
							<text>商务座：</text>
							<text class="color_1">20张</text>
						</view>
					</view>
				</view>
			</view>
		</view>
		
		
		
		
		<!-- 底部筛选 -->
		<view class="bottom_filte flex">
			<view class="flex" @click="onPopup">
				<image :src="imgUrl + '/upload/train_ticket/icon_4.png'" mode=""></image>
				<text>筛选</text>
			</view>
			<view class="flex" @click="onChange(0)">
				<image :src="imgUrl + '/upload/train_ticket/icon_5.png'" mode="" v-if="act_5 == false"></image>
				<image :src="imgUrl + '/upload/train_ticket/icon_act_5.png'" mode="" v-else></image>
				<text :class="act_5 == true?'active':''">发时最晚</text>
			</view>
			<view class="flex" @click="onChange(1)">
				<image :src="imgUrl + '/upload/train_ticket/icon_6.png'" mode="" v-if="act_6 == false"></image>
				<image :src="imgUrl + '/upload/train_ticket/icon_act_6.png'" mode="" v-else></image>
				<text :class="act_6 == true?'active':''">耗时最长</text>
			</view>
			<view class="flex" @click="onChange(2)">
				<image :src="imgUrl + '/upload/train_ticket/icon_7.png'" mode="" v-if="act_7 == false"></image>
				<image :src="imgUrl + '/upload/train_ticket/icon_act_7.png'" mode="" v-else></image>
				<text :class="act_7 == true?'active':''">价格最高</text>
			</view>
		</view>
		
		<uni-calendar ref="calendar" class="uni-calendar--hook" :clear-date="true" :date="info.date" :insert="info.insert" :lunar="info.lunar" :startDate="info.startDate"
				 :endDate="info.endDate" :range="info.range" @confirm="confirm" @close="close"/>
				 
				 
		<!-- 筛选弹出框 -->
		<uni-popup ref="popup" type="bottom" border-radius="10px 10px 0 0">
			<view class="popup_box">
				<view class="box_title flex">
					<text>清空</text>
					<text>筛选</text>
					<text>确定</text>
				</view>
				<view class="popup_cont">
					<!-- 车型选择 -->
					<view class="choice_box">
						<view class="title_box">车型选择</view>
						<view class="flex list_view">
							<text class="flex" v-for="(item,index) in modelList" :key="index">{{item}}</text>
						</view>
					</view>
					<!-- 出发时间 -->
					<view class="choice_box">
						<view class="title_box">出发时间</view>
						<view class="flex list_view">
							<text class="flex" v-for="(item,index) in Departuretime" :key="index">{{item}}</text>
						</view>
					</view>
					<!-- 到达时间 -->
					<view class="choice_box">
						<view class="title_box">到达时间</view>
						<view class="flex list_view">
							<text class="flex" v-for="(item,index) in arrivaltime" :key="index">{{item}}</text>
						</view>
					</view>
					<!-- 出发车站 -->
					<view class="choice_box">
						<view class="title_box">出发车站</view>
						<view class="flex station_view">
							<text class="flex" v-for="(item,index) in departurestation" :key="index">{{item}}</text>
						</view>
					</view>
					<!-- 到达车站 -->
					<view class="choice_box">
						<view class="title_box">到达车站</view>
						<view class="flex station_view">
							<text class="flex" v-for="(item,index) in arrivestation" :key="index">{{item}}</text>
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
				showCalendar: false,
				headHeigth:'',//'发时最晚','耗时最长','价格最高'
				bottomHeight:'',
				act_5:false,
				act_6:false,
				act_7:false,
				modelList:['高铁（G/C）','动车（D）','普通（Z/T/K）','其他（Y/L等）'],
				Departuretime:['早上00:00-06:00','上午06:00-12:00','下午12:00-18:00','晚上18:00-24:00'],
				arrivaltime:['早上00:00-06:00','上午06:00-12:00','下午12:00-18:00','晚上18:00-24:00'],
				departurestation:['上海虹桥','上海','上海松江','上海南'],
				arrivestation:['北京南','北京丰台','北京'],
				
			}
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.query_header').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
			uni.createSelectorQuery().select('.bottom_filte').boundingClientRect(data => {
				this.bottomHeight = data.height
				console.log(data)
			}).exec()
		},
		onShow() {
			// this.$refs.popup.open()
		},
		methods: {
			goChooseat(){
				uni.navigateTo({
					url:'/shopEx/trainTicket/order/chooseSeat'
				})
			},
			onBack() {
				uni.navigateBack()
			},
			goPage(){
				uni.navigateTo({
					url:'/shopEx/trainTicket/index/trainumdetails'
				})
			},
			// 点击筛选按钮
			onPopup(){
				this.$refs.popup.open()
			},
			onChange(index){
				if(index == 0){
					this.act_5 = !this.act_5
				}else if(index == 1){
					this.act_6 = !this.act_6
				}else if(index == 2){
					this.act_7 = !this.act_7
				}
			},
			onOpen() {
				this.$refs.calendar.open()
			},
			close(){
				console.log('弹窗关闭');
			},
			confirm(e) {
				console.log('confirm 返回:', e)
			},
		}
	}
</script>

<style lang="scss" scoped>
	view{
		box-sizing: border-box;
	}
	.flex{
		display: flex;
		align-items: center;
	}
	.query_page{
		.query_header{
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
				height: 100%;
				z-index: 0;
			}
			.view_calendar{
				position: relative;
				z-index: 1;
				padding:30rpx;
				text{
					color: #ffffff;
					font-size: 28rpx;
				}
				justify-content: space-between;
				.calendar_box{
					width: 260rpx;
					height: 52rpx;
					border-radius: 8rpx;
					opacity: 1;
					background: #ffffff;
					justify-content: space-between;
					padding: 0 20rpx;
					text{
						color: #016ff7 !important;
						font-size: 26rpx !important;
					}
					image{
						width: 28rpx;
						height: 28rpx;
					}
				}
			}

		}
		
		.content_box{
			padding: 20rpx 30rpx;
			.ticket_list{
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
						.line_prc{
							flex-direction: inherit !important;
							align-items: flex-end !important;
							text:nth-child(2){
								margin: 0 4rpx;
							}
							.color_1{
								color: #FF8812;
							}
							.color_2{
								color: #212121;
							}
							.font_1{
								 font-size: 28rpx;
							}
							.font_2{
								 font-size: 40rpx;
							}
						}
					}
					.item_line2{
						view{
							margin-right: 40rpx;
							font-size: 22rpx;
							text:nth-child(1){
								color: #212121;
								font-weight: 500;
							}
							.color_1{
								color: #016ff7;
							}
							.color_2{
								color: #999999;
							}
						}
						
					}
				}
			}
		}
		.bottom_filte{
			width: 100%;
			height: 92rpx;
			opacity: 1;
			background: #ffffff;
			padding: 30rpx;
			justify-content: space-between;
			position: fixed;
			left: 0;
			bottom:0;
			image{
				width: 30rpx;
				height: 30rpx;
				margin-right: 8rpx;
			}
			text{
				color: #212121;
				font-size: 26rpx;
			}
			.active{
				color: #016FF7 !important;
			}
		}
	
	
	
	.popup_box{
		width: 100%;
		border-radius: 24rpx 24rpx 0 0;
		opacity: 1;
		background: #ffffff;
		padding: 32rpx 30rpx;
		.popup_cont{
			-webkit-overflow-scrolling: touch; /* iOS弹性滚动 */
			overflow-y: scroll;
			max-height: 50vh;
		}
		.box_title{
			justify-content: space-between;
			color: #212121;
			font-size: 28rpx;
			color: #212121;
			text:nth-child(2){
				font-size: 30rpx !important;
				font-weight: bold;
			}
			text:nth-child(3){
				color: #016FF7 !important;
			}
		}
		.choice_box{
			margin-top: 40rpx;
			.title_box{
				color: #212121;
				font-size: 28rpx;
				margin-bottom: 18rpx;
			}
			.station_view{
				flex-wrap: wrap;
				.active{
					background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%) !important;
					color: #FFFFFF !important;
				}
				text{
					width: 31%;
					height: 60rpx;
					border-radius: 8rpx;
					background: #f7f7f7;
					color: #666666;
					margin-right: 20rpx;
					justify-content: center;
					margin-bottom: 20rpx;
				}
				text:nth-child(3n){
					margin-right: 0 !important;
				}
			}
			.list_view{
				flex-wrap: wrap;
				.active{
					background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%) !important;
					color: #FFFFFF !important;
				}
				text{
					width: 48%;
					height: 60rpx;
					border-radius: 8rpx;
					background: #f7f7f7;
					color: #666666;
					margin-right: 20rpx;
					justify-content: center;
					margin-bottom: 20rpx;
				}
				text:nth-child(2n){
					margin-right: 0 !important;
				}
			}
		}
		
	}
	
	
	
	
	
	
	
	}
	
</style>
