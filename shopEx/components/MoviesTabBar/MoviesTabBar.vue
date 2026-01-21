<template>
	<view>
		<view class="movies-tab-bar clearfix">
			<view class="col" :class="currentIndex === index ? 'active' : ''" v-for="(item, index) in moviesTabbar" :key="index">
				<view class="con" @click="onSwitchTab(index)">
					<uni-icons :type="item.icon" size="22" :color=" currentIndex===index ? '#FF8F3E': '#999999'"></uni-icons>
					<view class="text">{{ item.name }}</view>
				</view>
			</view>
		</view>
		<view style="height: 55px;"></view>
	</view>
</template>

<script>
	export default {
		name:"MoviesTabBar",
		props: {
			currentIndex: {
				type: Number,
				default: 0
			}
		},
		data() {
			return {
				moviesTabbar: [{
					icon: 'videocam',
					name: '电影'
				}, {
					icon: 'camera',
					name: '影院'
				}, 
				// {
				// 	icon: 'list',
				// 	name: '订单'
				// },
				]
			};
		},
		methods: {
			onSwitchTab(index) {
				if(this.currentIndex === index) return
				if(index === 0) {
					// 电影
					uni.redirectTo({
						url: '/shopEx/cinema/index/index'
					})
				}
				if(index === 1) {
					// 影院
					uni.redirectTo({
						url: '/shopEx/cinema/movies/movies'
					})
				}
				if(index === 2) {
					// 订单
					uni.redirectTo({
						url: '/shopEx/cinema/myOrder/myOrder?status=0'
					})
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
.movies-tab-bar{
	width: 100%;
	padding: 5px 0;
	text-align: center;
	position: fixed;
	bottom: 0;
	left: 0;
	z-index: 2;
	background-color: #FFFFFF;
	border-top: 1px solid rgba(0,0,0,0.1);
	.col{
		 // width: 33.33%;
		 width: 50%;
		float: left;
		.con{
			width: 60px;
			margin: 0 auto;
		}
		image{
			display: block;
			width: 22px;
			height: 22px;
			margin: 0 auto;
		}
		.text{
			color: #999999;
			font-size: 12px;
			padding-top: 2px;
		}
	}
	.active{
		.text{
			color: #FF8F3E;
		}
	}
}
</style>