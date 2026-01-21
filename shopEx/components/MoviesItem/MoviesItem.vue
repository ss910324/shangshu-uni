<template>
	<view class="movies-item" v-if="data" @click="onMovies(data)">
		<view class="con">
			<view class="top flex aItem-center">
				<view class="flex-1">
					<view class="name">{{ data.name || data.cinemaName }}</view>
					<view class="address">
						{{ data.address }}
					</view>
				</view>
				<view class="distance" v-if="false">
					<uni-icons type="location" size="14" color="#666"></uni-icons>
					<text>{{ getDistance(data.distance) }}km</text>
				</view>
			</view>
			<view class="bottom" v-if="hall">
				<uni-tag :inverted="true" :text="hall" type="primary" />
			</view>
			<view class="price-box" v-if="data.sellPrice">
				<text class="normal-price">¥{{ data.sellPrice }}起</text>
			</view>
		</view>
	</view>
</template>

<script>
	const app = getApp();
	export default {
		name:"MoviesItem",
		props: {
			data: {
				type: Object,
				default() {
					return null
				}
			}
		},
		created() {
			if(this.data.hall) {
				this.hall = this.data.hall.slice(0, 4).join('/')
			}
		},
		data() {
			return {
				isShowLatAndLng: false,
				distance: 0,
				hall: ''
			};
		},
		methods: {
			onMovies(data) {
				this.$emit("onMoviesItem", data)
			},
			getDistance(distance){
				return (parseInt(distance) / 1000).toFixed(1)
			}
		}
	}
</script>

<style lang="scss" scoped>
	.movies-item{
		padding:10rpx 0;
		.con{
			padding: 20rpx;
			border-radius: 6px;
			background-color: white;
			box-shadow: 0 1px rgba(0,0,0,0.1);
			.name{
				font-size: 15px;
			}
			.address{
				padding-top: 20rpx;
				font-size: 13px;
				color: #666666;
			}
			.bottom{
				padding-top: 10px;
				justify-content: space-between;
			}
			.distance{
				color: #666666;
				font-size: 13px;
				padding-left: 10rpx;
				text{
					display: inline-block;
					vertical-align: middle;
					margin-top: -5px;
				}
			}
			.price-box{
				padding-top: 10px;
				font-size: 13px;
				color: #666666;
			}
			.normal-price{
				padding-right: 10px;
				color: #FF4C4C;
				font-size: 14px;
			}
		}
	}
</style>