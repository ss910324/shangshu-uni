<template>
	<view class="ordering-shop-main">
		<!-- #ifdef MP-WEIXIN  -->
		<!-- <Back/> -->
		<!-- #endif -->
		<view class="background">
			<image 
				:src="bgUrl" 
				mode="widthFix"
				@load="onBgImageLoad"
				@error="onBgImageError"
			></image>
		</view>
		<view class="relative-content flex">
			<view class="top flex-1">
				<view class="tab-list clearfix">
					<view class="col">
						<view class="con" @click="onOrdering">
							<image 
								class="img" 
								v-if="id == 1" 
								:src="imgUrl +'/upload/tiao/mdl_zq.png'" 
								mode="aspectFill"
								@load="onTabImageLoad"
							></image>
							<image class="img" v-if="id == 2" :src="imgUrl +'/upload/tiao/kdj_zq.png'" mode="aspectFill" @load="onTabImageLoad"></image>
							<image class="img" v-if="id == 3" :src="imgUrl + '/upload/tiao/xbk_zq.png'" mode="aspectFill" @load="onTabImageLoad"></image>
							<image class="img" v-if="id == 4" :src="imgUrl +'/upload/tiao/rx_zq.png'" mode="aspectFill" @load="onTabImageLoad"></image>
							<image class="img" v-if="id == 5" :src="imgUrl + '/upload/tiao/nx_zq.png'" mode="aspectFill" @load="onTabImageLoad"></image>
							<image class="img" v-if="id == 7" :src="imgUrl + '/upload/tiao/ku_zq.png'" mode="aspectFill" @load="onTabImageLoad"></image>	
						</view>
					</view>
					<view class="col">
						<view class="con" @click="onMyOrder">
							<image class="img" v-if="id == 1" :src="imgUrl + '/upload/tiao/mdl_my.png'" mode="aspectFill" @load="onTabImageLoad"></image>
							<image class="img" v-if="id == 2" :src="imgUrl + '/upload/tiao/kdj_my.png'" mode="aspectFill" @load="onTabImageLoad"></image>
							<image class="img" v-if="id == 3" :src="imgUrl + '/upload/tiao/xbk_my.png'" mode="aspectFill" @load="onTabImageLoad"></image>
							<image class="img" v-if="id == 4" :src="imgUrl + '/upload/tiao/rx_my.png'" mode="aspectFill" @load="onTabImageLoad"></image>
							<image class="img" v-if="id == 5" :src="imgUrl + '/upload/tiao/nx_my.png'" mode="aspectFill" @load="onTabImageLoad"></image>
							<image class="img" v-if="id == 7" :src="imgUrl + '/upload/tiao/ku_my.png'" mode="aspectFill" @load="onTabImageLoad"></image>
						</view>
					</view>
				</view>
			</view>
			<view class="bottom">
				<view>1.付款成功后5-15分钟左右为您出餐，高峰期可能会延迟:建议您提前点餐。</view>
				<view>2.此订单为<text>特价产品</text>付款成功后将<text>无法退款</text>。</view>
				<view>3.出餐成功，请在订单详情内查看取餐码。</view>
				<view>4.出餐失败，1小时内原路退款至您的付款账户。</view>
			</view>
		</view>
	</view>
</template>

<script>
	import {baseURL} from '@/common/comUrl.js'
	// import Back from '../../components/Back.vue'
	const app = getApp()
	export default {
		components: {
		// 	Back
		},
		data() {
			return {
				id: '',
				code: '',
				name: '',
				bgUrl: '',
				imgUrl: baseURL,
				// 图片加载计数
				totalImages: 2, // 根据id显示的图片数量
				loadedImages: 0,
				isLoading: true // 全局loading状态
			}
		},
		onLoad(options) {
			// 显示全局loading
			uni.showLoading({
				title: '加载中...',
				mask: true // 防止背景点击
			})
			
			this.id = options.id || ''
			this.getDetail()
		},
		methods: {
			onOrdering() {
				if(!this.code) return
				uni.navigateTo({
					url: "/shopEx/ordering/storeList/storeList?id="+this.id + '&code=' + this.code + '&name=' + this.name + '&bgUrl=' + encodeURIComponent(this.bgUrl)
				})
			},
			onMyOrder() {
				if(!this.code) return
				uni.navigateTo({
					url: '/shopEx/ordering/myOrder/myOrder?brandCode=' + this.code + '&status=0'
				})
			},
			getDetail() {
				app.post('three.ApiFood/getBrandDetail', {
					id: this.id
				}, (res) => {
					console.log(res)
					if(res.code === 200) {
						this.code = res.data.code || ''
						this.name = res.data.name || ''
						this.bgUrl = res.data.bgUrl || ''
						
						// 如果没有背景图，直接减少总图片计数
						if (!this.bgUrl) {
							this.totalImages--
							this.checkAllLoaded()
						}
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						})
						// 接口错误时关闭loading
						this.closeLoading()
					}
				}, (err) => {
					// 接口失败回调
					console.error(err)
					uni.showToast({
						icon: 'none',
						title: '数据加载失败'
					})
					this.closeLoading()
				})
			},
			// 背景图加载完成
			onBgImageLoad() {
				this.loadedImages++
				this.checkAllLoaded()
			},
			// 标签图加载完成
			onTabImageLoad() {
				this.loadedImages++
				this.checkAllLoaded()
			},
			// 背景图加载失败
			onBgImageError() {
				console.error('背景图加载失败')
				this.totalImages--
				this.checkAllLoaded()
			},
			// 检查所有图片是否加载完成
			checkAllLoaded() {
				if (this.loadedImages >= this.totalImages) {
					this.closeLoading()
				}
			},
			// 关闭loading
			closeLoading() {
				if (this.isLoading) {
					this.isLoading = false
					uni.hideLoading()
				}
			}
		},
		// 页面卸载时确保loading已关闭
		onUnload() {
			this.closeLoading()
		}
	}
</script>
<style>
	page{
		height: 100%;
	}
</style>
<style lang="scss" scoped>
	.ordering-shop-main{
		height: 100%;
		display: flex;
		flex-direction: column;
		background-color: #F7F7F7;
		
		.clearfix::after {
			content: "";
			display: table;
			clear: both;
		}
		.background{
			// height: 420px;
			border-bottom-left-radius: 50px;
			// overflow: hidden;
			image{
				width:100%;
				// height: 420px;
				display: block;
			}
		}
		.relative-content{
			position: relative;
			top: -40px;
			flex-direction: column;
			background-color: #F7F7F7;
			border-top-left-radius: 20px;
			border-top-right-radius: 20px;
			.tab-list{
				.col{
					width: 49%;
					float: left;
					box-sizing: border-box;
					.con{
						padding:15px 10px;
						border-radius: 10px;

						.img{
							width: 169px;
							height: 222px;

						}

					}
				}
			}
			.btn{
				width: 150px;
				line-height: 40px;
				margin: 20px auto;
				text-align: center;
				color: #6639a6;
				border-radius: 3px;
				border: 1px solid rgba(0,0,0,0.1);
				text{
					padding-left: 10px;
					font-size: 18px;
				}
			}
			.bottom{
				line-height: 1.8em;
				padding:15px 20px;
				margin: 0 10px;
				margin-top: -5px;
				color: #999999;
				font-size: 13px;
				background: #fff;
				border-radius: 8px;
				text{
					color: #E61C2C;
				}
			}
		}
	}
</style>
