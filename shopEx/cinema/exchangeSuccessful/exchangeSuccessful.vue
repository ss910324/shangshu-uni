<template>
	<view class="exchange-successful">
		<view v-if="orderInfo">
			<view class="movies-details">
				<view class="con flex">
					<view class="img">
						<image :src="orderInfo.pic"></image>
					</view>
					<view class="demo">
						<view class="name">{{ orderInfo.movieName }}</view>
						<view class="det">{{ orderInfo.hallName }}</view>
						<view class="det">{{ orderInfo.showTime }}</view>
						<view class="det">
							已选择：
							<text class="seat" v-for="(item, index) in orderInfo.selectedList" :key="index">{{ showSeat(item) }}</text>
						</view>
						<view class="det">状 态：等待出票</view>
					</view>
				</view>
			</view>
			<view class="name-address">
				<view class="con flex aItem-center">
					<view class="demo flex-1">
						<view class="name">{{ orderInfo.cinemaName }}</view>
						<view class="address">地址：{{ orderInfo.cinemaAddress }}</view>
					</view>
					<view class="btn" @click="onGuide">导航</view>
				</view>
			</view>
			<view class="order-info">
				<view class="con">
					<view class="item">确认接受：不可调座，不可退款</view>
					<view class="item">实付金额：<text class="price">¥{{ orderInfo.totalPrice }}</text></view>
				</view>
			</view>
		</view>
		
		
		<view class="notice">
			<view>请在出票后点击查看取票码</view>
			<view>如有疑问请您联系客服</view>
		</view>
		
		<view style="height: 50px;"></view>
		<view class="footer flex aItem-center">
			<view class="contact flex-1"></view>
			<view class="btn" @click="onIndex">返回首页</view>
		</view>
	</view>
</template>

<script>
	import { nav } from '../../common/utils.js';
	export default {
		data() {
			return {
				orderInfo: null
			}
		},
		onLoad() {
			if(uni.getStorageSync("orderInfo")) {
				this.orderInfo = JSON.parse(uni.getStorageSync("orderInfo"));
				uni.removeStorageSync("orderInfo");
			}
			console.log('orderInfo', this.orderInfo)
		},
		methods: {
			onIndex() {
				uni.redirectTo({
					url: "/shopEx/cinema/index/index"
				})
			},
			onGuide() {
				nav(this.orderInfo.lat, this.orderInfo.lng, this.orderInfo.cinemaName, this.orderInfo.cinemaAddress)
			},
			showSeat(data) {
				const arr = data.split(':');
				const row = arr[0];
				const col = arr[1];
				return row + '排' + col + '座'
			}
		}
	}
</script>

<style lang="scss" scoped>
	.exchange-successful{
		.movies-details{
			padding: 20rpx;
			.con{
				padding: 20rpx;
				background-color: white;
				box-shadow: 1px 1px 5px rgba(0,0,0,0.1);
				border-radius: 6px;
			}
			.img{
				border-radius: 6px;
				overflow: hidden;
				image{
					width: 200rpx;
					height: 250rpx;
					display: block;
				}
			}
			.demo{
				padding-left: 20rpx;
				min-width: 0;
				flex-direction: column;
				.name {
					font-size: 15px;
					text{
						color: #FF4C4C;
						font-size: 13px;
						padding-left: 20rpx;
					}
				}
				.det{
					padding-top: 14rpx;
					font-size: 13px;
					.price{
						color: #FF4C4C;
					}
					.seat{
						display: inline-block;
						color: #FF8F3E;
						font-size: 13px;
						padding-right: 10px;
					}
				}
			}
		}
		.name-address{
			padding: 0 20rpx;
				
			.con{
				padding: 20rpx;
				background-color: white;
				box-shadow: 1px 1px 5px rgba(0,0,0,0.1);
				border-radius: 6px;
				font-size: 13px;
				.demo{
					padding-right: 10rpx;
				}
				.btn{
					color: #FF4C4C;
				}
			}
		}
		.order-info{
			padding: 20rpx;
			.con{
				padding: 20rpx;
				background-color: white;
				box-shadow: 1px 1px 5px rgba(0,0,0,0.1);
				border-radius: 6px;
				font-size: 13px;
				.item{
					padding-top: 10rpx;
					.price{
						color: #FF4C4C;
					}
					&:first-child{
						padding-top: 0;
					}
				}
			}
		}
		
		.notice{
			padding: 50rpx 20rpx;
			text-align: center;
			line-height: 1.8em;
			font-size: 17px;
			color: #666666;
		}
		
		.footer{
			position: fixed;
			bottom: 0;
			left: 0;
			right: 0;
			border-top: 1px solid rgba(0, 0, 0, 0.1);
			z-index: 1;
			background-color: white;
			.btn{
				width: 200rpx;
				line-height: 50px;
				text-align: center;
				color: white;
				background-color: #6639a6;
			}
		}
	}
	
</style>
