<template>
	<view class="ordering-index">
		<view class="list">
			<view class="item" v-for="(item, index) in list" :key="index">
				<view class="con flex aItem-center" @click="onShopMain(item)">
					<view class="img">
						<image :src="item.url" mode="aspectFill"></image>
					</view>
					<view class="demo flex-1">
						<view class="name">{{ item.name }}</view>
						<!-- <view class="det flex-1">{{ item.remark }}</view> -->
					</view>
					<view class="btn">去下单</view>
				</view>
			</view>
		</view>
		<uni-load-more status="noMore"></uni-load-more>
	</view>
</template>

<script>
	const app = getApp()
	export default {
		data() {
			return {
				list: []
			}
		},
		onLoad() {
			this.getBrand()
		},
		methods: {
			onShopMain(data) {
				uni.navigateTo({
					url: "/shopEx/ordering/shopMain/shopMain?id="+data.id
				})
			},
			getBrand() {
				const that = this
				app.get('three.ApiFood/getBrand', {}, (res) => {
					console.log(res)
					if(res.code === 200) {
						that.list = res.data || []
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						})
					}
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
.ordering-index{
	.list{
		padding: 5px 10px;
		.item{
			padding: 5px 0;
			.con{
				padding: 10px;
				background-color: white;
				border-radius: 6px;
				align-items: center;
				.img{
					width: 60px;
					height: 60px;
					overflow: hidden;
					border-radius: 3px;
					image{
						width: 60px;
						height: 60px;
						display: block;
					}
				}
				.demo{
					padding-left: 10px;
					flex: 1;
					.det{
						padding-top: 5px;
						color: #666666;
						font-size: 13px;
					}
				}
				.btn{
					color: white;
					padding: 5px 12px;
					border-radius: 14px;
					font-size: 12px;
					background-color: #6639a6;
				}
			}
		}
	}
}
</style>
