<template>
	<view class="trai_details">
		<!-- 头部信息 -->
		<view class="info_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img1.png'" mode="widthFix" class="top_img"></image>
			<view class="header_title flex">
				<view class="flex" style="justify-content: center;width: 60rpx;height: 60rpx;">
					<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
				</view>
				<text class="flex">{{from_date}} {{theWeek}} 出发</text>
			</view>
		</view>
		
		<view class="ticket_info" :style="'margin-top:'+(headHeigth+44)+'px;'">
			<!-- 车票信息 -->
			<view class="info_item">
				<view class="item_line1 flex">
					<view class="flex line_view">
						<text class="text_time">{{detailItem.from_time}}</text>
						<view class="flex">
							<image :src="imgUrl + '/upload/train_ticket/icon_2.png'" mode=""></image>
							<text class="text_name">{{detailItem.begin_station}}</text>
						</view>
					</view>
					<view class="flex line_view line_time" @click="goPage">
						<text>{{detailItem.run_time}}</text>
						<image :src="imgUrl + '/upload/train_ticket/icon_T.png'" mode=""></image>
						<text>{{detailItem.train_code}}</text>
					</view>
					<view class="flex line_view">
						<text class="text_time">{{detailItem.to_time}}</text>
						<view class="flex">
							<image :src="imgUrl + '/upload/train_ticket/icon_3.png'" mode=""></image>
							<text class="text_name">{{detailItem.end_station}}</text>
						</view>
					</view>
				</view>
				<view class="votes_info flex">
					<view class="votes_item flex" v-for="(item,index) in detailItem.seats" :key="index" :class="act == index?'active':''" @click="onChoose(item,index)">
						<text class="flex" :class="item.left_ticket_num == '0'?'color_':''">{{item.seat_type_name}}</text>
						<text class="flex" :class="item.left_ticket_num == '0'?'color_':''">￥{{item.ticket_price}}</text>
						<text class="flex" :class="item.left_ticket_num == '0'?'color_':''">{{item.left_ticket_num > 0?'有票':'无'}}</text>
						<image :src="imgUrl + '/upload/train_ticket/icon_11.png'" mode="widthFix" class="" v-if="index == act"></image>
					</view>
				</view>
			</view>
			<!-- 12306购票 -->
			<view class="pur_tickets flex">
				<view class="pur_left flex">
					<image :src="imgUrl + '/upload/train_ticket/icon_G.png'"></image>
					<view class="flex">
						<text>12306购票</text>
						<text>12306支持 05:00 - 23:30 出票</text>
					</view>
				</view>
				<view class="flex pur_btn" @click="goReservation">预订</view>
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
				ticketInfo:[],
				act:null,
				detailItem:'',
				theWeek:'',
				from_date:'',
				userInfo:''
			}
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.header_title').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
		},
		onLoad(option) {
			console.log('获取数据');
			if(option){
				this.detailItem = JSON.parse(option.item)
				this.theWeek = option.theWeek
				
				// 假设原始日期格式为 "2023-10-15"
				const fullDate = option.from_date;
				
				// 去掉年份（保留月份和日）
				const dateWithoutYear = fullDate.substring(5); // 结果: "10-15"
				// 如果需要更友好的格式
				const parts = fullDate.split('-');
				const friendlyFormat = `${parts[1]}月${parts[2]}日`; // 结果: "10月15日"
				this.from_date = friendlyFormat

			}
		},
		onShow() {
			this.getPersinfo()
		},
		methods: {
			// 获取个人信息/?s=/ApiTrainTicket/getCustomerInfo&aid=1
			getPersinfo(){
				const that = this
				app.get('/api/train/getCustomerInfo', {}, (res)=> {
					console.log(res);
					this.userInfo = res.data
				}, function(err) {
					console.error('获取配置失败', err)
				})
			},
			// 返回
			onBack(){
				uni.navigateBack()
			},
			goReservation(){
				// uni.navigateTo({
				// 	url:'/shopEx/trainTicket/index/toLogin'
				// })
				if(this.userInfo.is_login == 0){
					// 未登录，跳转登录页面
					uni.navigateTo({
						url:'/shopEx/trainTicket/index/toLogin'
					})
				}else{
					
					console.log(this.act);
					// return
					if(this.act == null){
						uni.showToast({
							title:'请选择座次！',
							icon:'none'
						})
						return false
					}else{
						uni.navigateTo({
							url:'/shopEx/trainTicket/index/fillintheorder?detailItem=' + JSON.stringify(this.detailItem) + '&from_date=' + this.from_date + '&theWeek=' + this.theWeek + '&seat_index=' + this.act
						})
					}
					
				}
				
			},
			onChoose(item,index){
				if(item.left_ticket_num != 0){
					this.act = index
				}else{
					
				}
			},
			goPage(){
				
				uni.navigateTo({
					url:'/shopEx/trainTicket/index/stopstation?detailItem=' + JSON.stringify(this.detailItem) + '&from_date=' + this.from_date
				})
			},
		}
	}
</script>

<style lang="scss" scoped>
	.flex{
		display: flex;
		align-items: center;
	}
.trai_details{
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
				// margin: auto;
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
	.ticket_info{
		padding: 30rpx 30rpx;
		position: relative;
		z-index: 1;
		.info_item{
			width: 100%;
			min-height: 190rpx;
			border-radius: 16rpx;
			opacity: 1;
			background: #ffffff;
			margin-bottom: 20rpx;
			padding: 30rpx 20rpx;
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
	}
	.votes_info{
		// justify-content: space-between;
		overflow: visible;
		overflow-y: scroll;
		width: 100%;
		.active{
			border: 2rpx solid #016ff7 !important;
		}
		.votes_item{
			width: 25%;
			height: 164rpx;
			border-radius: 8rpx;
			opacity: 1;
			border: 2rpx solid #ecedee;
			background: #fafafa;
			flex-direction: column;
			justify-content: center;
			position: relative;
			white-space: nowrap;
			margin-right: 20rpx;
			padding: 0 24rpx;
			image{
				width: 46rpx;
				height: 42rpx;
				position: absolute;
				bottom: -2rpx;
				right: -2rpx;
			}
			text:nth-child(1){
				color: #212121;
				font-size: 28rpx;
				font-weight: bold;
			}
			text:nth-child(2){
				color: #212121;
				font-size: 26rpx;
				padding: 20rpx;
			}
			text:nth-child(3){
				color: #016ff7;
				font-size: 24rpx;
			}
			.color_{
				color: #999999 !important;
			}
		}
	}
	.pur_tickets{
		width: 100%;
		min-height: 140rpx;
		border-radius: 16rpx;
		opacity: 1;
		background: #ffffff;
		justify-content: space-between;
		padding: 30rpx 20rpx;
		.pur_left{
			image{
				width: 80rpx;
				height: 80rpx;
				margin-right: 16rpx;
			}
			view{
				flex-direction: column;
				justify-content: space-between;
				height: 80rpx;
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
		}
		
		.pur_btn{
			width: 132rpx;
			height: 60rpx;
			border-radius: 208rpx;
			opacity: 1;
			background: linear-gradient(270deg, #016ef7 0%, #028ff9 100%);
			color: #ffffff;
			font-size: 28rpx;
			justify-content: center;
		}
	}
}

</style>
