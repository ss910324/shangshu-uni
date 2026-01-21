<template>
	<view class="movies-content">
		<view>
			<view class="search-content">
				<uni-search-bar placeholder="搜索影院" @confirm="search" v-model="searchValue" :cancel-button="false"></uni-search-bar>
			</view>
			<view class="address-brand-content">
				<AddressBrand :city="city" :brand="brandList" @onBrand="onBrand"/>
			</view>
			<view class="movies-list">
				<MoviesItem v-for="(item, index) in list" :key="index" :data="item" @onMoviesItem="onMoviesItem"/>
			</view>
			<uni-load-more :status="loading"></uni-load-more>
		</view>
		<view style="height: 50px;"></view>
		<MoviesTabBar :currentIndex="1"/>
	</view>
</template>

<script>
	import AddressBrand from '../../components/AddressBrand/AddressBrand.vue';
	import MoviesItem from '../../components/MoviesItem/MoviesItem.vue';
	import MoviesTabBar from '../../components/MoviesTabBar/MoviesTabBar.vue';
	const app = getApp();
	export default {
		components: {
			AddressBrand,
			MoviesItem,
			MoviesTabBar
		},
		data() {
			return {
				loading: 'loading',
				
				searchValue: '',
				data: null,
				city: '',
				brandList: [],
				brand: '',
				list: [],
				page: 1,
				pagesize: 10
			}
		},
		onShow() {
			this.city = app.globalData.city || '';
			this.cinemabrand()
			this.cinemalist()
		},
		methods: {
			search() {
				this.cinemalist()
			},
			onBrand(data) {
				this.brand = data;
				this.cinemalist();
			},
			cinemabrand() {
				app.post('three.ApiMovie/getcinemafilter', {
					city: this.city
				}, res => {
					if(res.code === 200) {
						this.brandList = [];
						res.data.forEach(item => {
							this.brandList.push({
								text: item.name,
								value: item.id
							})
						})
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						})
					}
				})
			},
			onMoviesItem(data) {
				uni.navigateTo({
					url: "/shopEx/cinema/details/details?cinemaId=" + data.cinemaId +
					"&cinemaCode=" + data.cinemaCode + "&lat=" + data.lat + "&lng=" + data.lng
				})
			},
			cinemalist() {
				app.post('three.ApiMovie/getcinemalist', {
					lat: app.globalData.lat,
					lng: app.globalData.long,
					brandId: this.brand,
					city: this.city,
					search: this.searchValue
				}, res => {
					if(res.code === 200) {
						this.list = res.data || []
					} else {
						uni.showToast({
							icon: 'none',
							title: res.message
						})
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
	::v-deep .address-brand-container .brand .uni-select{
		text-align: right;
		border: none!important;
	}
</style>
<style lang="scss">
	.movies-content {
		.search-content{
			background-color: white;
		}
	}
	.movies-list{
		padding: 10rpx 20rpx;
	}
	.address-brand-content{
		padding: 0 20rpx 10rpx 20rpx;
		background-color: white;
	}
</style>
