<template>
	<view class="movies-list-content">
		<view>
			<view class="movies-content" v-if="moviesData">
				<view class="con flex">
					<view class="img">
						<image :src="moviesData.posterUrl"></image>
					</view>
					<view class="demo flex flex-1">
						<view class="name flex-1 ellipsis">
							{{ moviesData.name }} <text>{{ moviesData.version }}</text>
						</view>
						<view class="det">导演：{{ moviesData.director }}</view>
						<view class="det ellipsis">主演：{{ moviesData.star }}</view>
						<view class="det">{{ moviesData.duration }}分钟</view>
						<view class="det">上映时间：{{ moviesData.releaseTime}}</view>
					</view>
				</view>
				<view class="bottom two-line-text ">
					{{ moviesData.description }}
				</view>
			</view>
			<view class="address-brand-content">
				<AddressBrand :city="city" :brand="brandList" @onBrand="onBrand"/>
			</view>
			<view class="movies-list">
				<MoviesItem v-for="(item, index) in list" :key="index" :data="item" @onMoviesItem="onMoviesItem"/>
			</view>
			<uni-load-more :status="loading"></uni-load-more>
		</view>
	</view>
</template>

<script>
	import AddressBrand from '../../components/AddressBrand/AddressBrand.vue';
	import MoviesItem from '../../components/MoviesItem/MoviesItem.vue';
	const app = getApp();
	export default {	
		components: {
			AddressBrand,
			MoviesItem,
		},
		data() {
			return {
				loading: 'loading',
				
				isEmpty: false,
				moviesData: null,
				brandList: [],
				brand: '',
				city: '',
				list: []
			}
		},
		onShow() {
			this.city = app.globalData.city || '';
			if(uni.getStorageSync("moviesData")) {
				this.moviesData = JSON.parse(uni.getStorageSync("moviesData"));
				uni.removeStorageSync("moviesData");
			}
			this.cinemabrand();
			this.moviecinemalist();
		},
		methods: {
			onMoviesItem(data) {
				uni.navigateTo({
					url: "/shopEx/cinema/details/details?movieId=" + this.moviesData.movieId + "&movieCode=" + this.moviesData.movieCode + "&cinemaId=" + data.cinemaId +
					"&cinemaCode=" + data.cinemaCode + "&lat=" + data.lat + "&lng=" + data.lng
				})
			},
			onBrand(data) {
				this.brand = data;
				this.moviecinemalist();
			},
			cinemabrand() {
				app.post('three.ApiMovie/getMovieCinemafilter', {
					city: this.city,
					movieId: this.moviesData ? this.moviesData.movieId : ''
				}, res => {
					if(res.code === 200) {
						this.brandList = [];
						res.data.forEach(item => {
							this.brandList.push({
								text: item.name,
								value: item.id
							})
						})
					}
				})
			},
			moviecinemalist() {
				app.post('three.ApiMovie/getcinemalist', {
					lat: app.globalData.lat,
					lng: app.globalData.long,
					brandId: this.brand,
					city: this.city
				}, res => {
					if(res.code === 200) {
						this.list = res.data || []
					}
					
					this.$nextTick(() => {
						this.loading = 'noMore'
					})
				})
			}
		}
	}
</script>
<style>
	::v-deep .address-brand-container .district .uni-select{
		text-align: right;
		border: none!important;
	}
	::v-deep .address-brand-container .brand .uni-select{
		text-align: right;
		border: none!important;
	}
</style>
<style lang="scss" scoped>
	.flex{
		align-items: center;
	}
	.movies-content{
		padding: 20rpx;
		background-color: white;
		margin-bottom: 10rpx;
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
					color: #FF8F3E;
					font-size: 13px;
					padding-left: 20rpx;
				}
			}
			.det{
				padding-top: 10rpx;
				font-size: 13px;
			}
		}
		.bottom{
			padding-top: 10px;
			line-height: 1.5em;
			font-size: 13px;
		}
	}
	.address-brand-content{
		padding: 10rpx 20rpx;
		background-color: white;
	}
	.movies-list{
		padding: 0 20rpx;
	}
</style>
