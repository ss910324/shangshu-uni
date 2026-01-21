<template>
	<view class="stop_station">
		<!-- 头部信息 -->
		<view class="query_header" style="padding-top: 44px;">
			<image :src="imgUrl + '/upload/train_ticket/top_img.png'" mode="" class="top_img"></image>
			<view class="header_title flex">
				<image :src="imgUrl + '/upload/train_ticket/icon_left.png'" mode="" @click="onBack"></image>
				<text class="flex">经停站</text>
			</view>
			<view class="view_calendar flex">
				<text class="flex">车站</text>
				<text class="flex">到达</text>
				<text class="flex">出发</text>
				<text class="flex">停留</text>
			</view>
		</view>
		<view class="station_list" :style="'margin-top:'+headHeigth+'px;'">
			<view class="list_item flex" v-for="(item,index) in stopList" :key="index">
				<view class="item_left flex">
					<text class="flex ver_line" :style="index == 0?'background:#fff !important;':''"></text>
					<text class="flex circle" :class="index == 0 || index == stopList.length-1?'item_act':''"></text>
					<text class="flex ver_line" :style="index == stopList.length-1?'background:#fff !important;':''"></text>
				</view>
				<view class="item_right flex">
					<text class="flex" :class="index == 0 || index == stopList.length-1?'spc_color':''">{{item.station_name}}</text>
					<text class="flex" :class="index == 0 || index == stopList.length-1?'spc_color':''">{{item.arrive_time}}</text>
					<text class="flex" :class="index == 0 || index == stopList.length-1?'spc_color':''">{{item.start_time}}</text>
					<text class="flex" :class="index == 0 || index == stopList.length-1?'spc_color':''">{{item.interval}}</text>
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
				stopList:[],
				detailItem:'',
				from_date:''
			}
		},
		onReady() {
			//.box获取class为box的元素，如果使用的id= 'box' 则使用'#box'
			uni.createSelectorQuery().select('.query_header').boundingClientRect(data => {
				this.headHeigth = data.height
				console.log(data)
			}).exec()
		},
		onLoad(option) {
			if(option){
				this.detailItem = JSON.parse(option.detailItem)
				this.from_date = option.from_date
			}
			console.log(JSON.parse(option.detailItem));
		},
		onShow() {
			this.getQuerylist()
		},
		methods: {
			// 返回
			onBack(){
				uni.navigateBack()
			},
			// 获取车站列表/ApiTrainTicket/queryByTrainCode
			getQuerylist(){
				const that = this
				let dateTimeStr = this.detailItem.from_date_time;
				let datePart = dateTimeStr.split(' ')[0]; // 得到 “2025-10-31”
				app.get('/api/train/queryByTrainCodeV2', {
					train_code:this.detailItem.train_code,
					train_no:this.detailItem.train_no,
					from_date:datePart,
					from_station:this.detailItem.from_station,
					to_station:this.detailItem.to_station,
				}, (res)=> {
					if(res.code == 200){
						this.stopList = res.data
						console.log(res.data);
					}else{
						uni.showToast({
							title:res.message,
							icon:'none'
						})
						return
					}
				}, function(err) {
					console.error('获取配置失败', err)
				})
			},
		}
	}
</script>
<style>
	page{background-color: #fff !important;}
</style>
<style lang="scss" scoped>
	view{
		box-sizing: border-box;
	}
	.flex{
		display: flex;
		align-items: center;
	}
	.stop_station{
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
				justify-content: space-between;
				position: relative;
				z-index: 1;
				padding: 24rpx 30rpx;
				text{justify-content: center;width: 25%;}
			}
		}
		.station_list{
			.item_act{
				background: #016ff7 !important;
				border: none !important;
			}
			.list_item{
				justify-content: space-between;
				padding: 0 30rpx;
				.item_left{
					flex-direction: column;
					margin-right: 28rpx;
					.ver_line{
						width: 4rpx;
						height: 40rpx;
						background: #F0F0F0;
					}
					.circle{
						width: 18rpx;
						height: 18rpx;
						opacity: 1;
						border: 2rpx solid #eeeeee;
						background: #ffffff;
						border-radius: 50%;
					}
					.ver_line{
						width: 4rpx;
						height: 41rpx;
						background: #F0F0F0;
					}
				}
				.spc_color{color: #016ff7 !important;}
				.item_right{
					width: 100%;
					border-bottom: 2rpx solid #F7F7F7;
					height: 98rpx;
					// padding-left: 28rpx;
					justify-content: space-between;
					text:nth-child(1){
						justify-content: flex-start !important;
					}
					text{
						width: 25%;
						justify-content: center;
						color: #666666;
						font-size: 26rpx;
						font-weight: 中等;
					}
				}
			}
		}
		
		
	}
</style>
