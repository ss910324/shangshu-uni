<template>
	<view class="to_login">
		<!-- 头部信息 -->
		<view class="info_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img1.png'" mode="widthFix" class="top_img">
			</image>
			<view class="header_title flex">
				<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
				<text class="flex">选择车次</text>
			</view>
		</view>
		<view class="ticket_info"
			:style="'margin-top:'+(headHeigth+44)+'px;height:calc(100vh - '+(headHeigth+44+bottomGeight)+'px);'">
			<view class="same_box setting_box">
				<view class="form_view flex">
					<view class="view_left">到达站</view>
					<view class="view_right">
						<view class="picker_view">
							<picker mode="selector" class="picker_" @change="onPickerChange" :value="index" :range="types" range-key="name">
								<view class="uni_input flex">
									<text :style="typeName == ''?'color:#999999 !important;':''">{{typeName == ''?'请选择到达站':typeName}}</text>
									<image :src="imgUrl + '/upload/train_ticket/icon_12.png'" mode="" @click="onChange"></image>
								</view>
							</picker>
						</view>
					</view>
				</view>
				
				<view class="form_view flex">
					<view class="view_left">出发日期</view>
					<view class="view_right">
						<view class="picker_view">
							<picker mode="date" :value="date" :start="startDate" :end="endDate" @change="bindDateChange">
								<view class="uni_input flex">
									<text :style="date == ''?'color:#999999 !important;':''">{{date == ''?'请选择出发日期':date}}</text>
									<image :src="imgUrl + '/upload/train_ticket/icon_12.png'" mode="" @click="onChange"></image>
								</view>
							</picker>
						</view>
					</view>
				</view>
				<view class="query_btn flex" @click="goPage">查询可改签车次</view>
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
			const currentDate = this.getDate({
				format: true
			})
			return {
				imgUrl: baseURL,
				headHeigth: '',
				bottomGeight: '',
				types: [
					{'id':0,'name':'身份证'},
					{'id':1,'name':'护照'},
					{'id':2,'name':'外国人永久居留身份证'},
					{'id':3,'name':'港澳台居民居住证'}
				],
				typeName:'',
				index: 0,
				date: '',
			}
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.header_title').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
			// uni.createSelectorQuery().select('.the_btn').boundingClientRect(data => {
			// 	this.bottomGeight = data.height
			// 	console.log(data)
			// }).exec()

		},
		computed: {
			startDate() {
				return this.getDate('start');
			},
			endDate() {
				return this.getDate('end');
			}
		},
		methods: {
			goPage(){
				uni.navigateTo({
					url: '/shopEx/trainTicket/order/canTrainumber'
				})
			},
			// 选择出发日期
			 bindDateChange: function(e) {
				this.date = e.detail.value
			},
			// 选择到达站
			onPickerChange(e){
				console.log('picker发送选择改变，携带值为', e.detail.value)
				this.index = e.detail.value
				this.typeName = this.types[e.detail.value].name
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
			getDate(type) {
				const date = new Date();
				let year = date.getFullYear();
				let month = date.getMonth() + 1;
				let day = date.getDate();
	
				if (type === 'start') {
					year = year - 10;
				} else if (type === 'end') {
					year = year + 10;
				}
				month = month > 9 ? month : '0' + month;
				day = day > 9 ? day : '0' + day;
				return `${year}-${month}-${day}`;
			}
		}
	}
</script>

<style lang="scss" scoped>
	.flex {
		display: flex;
		align-items: center;
	}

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
		
		
		.same_box{
			position: relative;
			z-index: 1;
			width: 100%;
			border-radius: 16rpx;
			opacity: 1;
			background: #ffffff;
			padding: 0 20rpx 30rpx;
			margin-bottom: 20rpx;
		}
		.ticket_info{
			padding: 30rpx;
			overflow: hidden;
			overflow-y: scroll;
			-webkit-overflow-scrolling: touch; /* iOS弹性滚动 */
			position: relative;
			z-index: 1;
			.setting_box{
				.query_btn{
					width: 100%;
					height: 90rpx;
					border-radius: 188rpx;
					opacity: 1;
					background: linear-gradient(90deg, #028ff9 0%, #016ef7 100%);
					color: #ffffff;
					font-size: 30rpx;
					font-weight: 600;
					justify-content: center;
				}
				.form_view{
					padding: 40rpx 0;
					border-bottom: 2rpx solid #F7F7F7;
					justify-content: space-between;
					.view_left{
						color: #212121;
						font-size: 30rpx;
						font-weight: 500;
						width: 22%;
					}
					.view_right{
						width: 70%;
						.pass_type{
							width: 100%;
							justify-content: space-between;
							text{
								width: 120rpx;
								height: 48rpx;
								border-radius: 4rpx;
								opacity: 1;
								background: #f7f7f7;
								color: #999999;
								font-size: 26rpx;
								justify-content: center;
							}
							image{
								width: 24rpx;
								height: 24rpx;
								position: absolute;
								right: 0;
								bottom: 0;
							}
							.act_type{
								border-radius: 4rpx;
								opacity: 1;
								background: #edf7ff !important;
								color: #016ff7 !important;
							}
						}
						.picker_view{
							width: 100%;
							.uni_input{
								width: 100%;
								justify-content: space-between;
							}
							text{
								color: #212121;
								font-size: 30rpx;
							}
							image{
								width: 16rpx;
								height: 26rpx;
							}
						}
						.gender_view{
							width: 100%;
							view{width: 30%;}
							image{
								position: relative !important;
								width: 30rpx !important;
								height: 30rpx !important;
								margin-right: 10rpx;
							}
						}
					}
				}
			}
			.notice_box{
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
		}
		

	}
</style>