<template>
	<view>

		<scroll-view class="w100" scroll-y="true" :scroll-into-view="scrollIntoId" :style="{height:scrollHeight}"
			@touchmove.stop.prevent>
			<view class="search_box ">
				<image class="img" :src="pre_url+'/static/img/search_ico.png'"></image>
				<input :value="title" placeholder="城市/拼音" placeholder-style="font-size:24rpx;color:#C2C2C2"
					@input="searchChange"></input>
				<view class="close" v-if="title.trim()" @click="clearIcon">
					<uni-icons type="closeempty"></uni-icons>
				</view>
			</view>
			<view v-if="disdingwei" id="hot">
				<!-- 定位模块 -->
				<view class="dingwei" style="display: none;">
					<view class="grey flexa fsmall">
						当前定位城市
					</view>
					<view class="dingwei_city">
						<view class="dingwei_city_one" @tap="back_city(position,true)">
							{{position?position.city:'定位失败'}}
						</view>
						<view class="bold blue fmiddle" @click="getWarpweft">
							<text style="color:#6a7ef8 ;">{{po_tips}}</text>
						</view>
					</view>
				</view>

				<!-- 热门 -->
				<view class="dingwei" v-if="hotCity">
					<view class="grey flexa fsmall">
						热门城市
					</view>
					<view class="dingwei_city dingwei_city_zuijin">
						<view class="dingwei_city_one" v-for="(item,index) in hotCity" :key="index"
							@tap="back_city(item)">
							{{item.city_name}} ({{item.airport_name}})
						</view>
					</view>
				</view>

			</view>


			<!-- 城市列表 -->
			<view v-if="searchValue == ''" v-for="(item, index) in list" :id="item.idx" :key="item.idx">
				<view class="letter-header bold">{{ item.idx }}</view>
				<view class="contents">
					<view class="city-div" v-for="(city, i) in item['cities']" :key="i" @tap="back_city(city)">
						<text class="city">{{ city.city_name }} ({{city.airport_name}})</text>
					</view>
				</view>

			</view>
			<view class="list_null flex" v-if="list.length<=0">
				<image :src="imgUrl + '/upload/train_ticket/img_null.png'" mode="widthFix"></image>
				<text>暂无数据</text>
			</view>

			<view class="placeholder footer"></view>
		</scroll-view>

		<!-- 右侧字母 -->
		<!-- 	<view class="letters" id="list" v-if="searchValue == ''" @touchstart="touchStart"
			@touchmove.stop.prevent="touchMove" @touchend="touchEnd">
			<view class="fmin" v-for="item in letter" :key="item">{{ item }}</view>
		</view> -->

		<!-- 选中之后字母 -->
		<!-- 	<view class="mask" v-if="touchmove">
			<view class="mask-r bold">{{scrollIntoId}}</view>
		</view> -->
	</view>
</template>

<script>
	// import Citys from '@/citylist.js';
	const app = getApp()
	import {
		baseURL
	} from '@/common/comUrl.js'
	export default {

		data() {
			return {
				statusBar: '0px',
				customBar: '45px',
				imgUrl: baseURL,
				winHeight: 0,
				itemHeight: 0,
				winOffsetY: 0,
				touchmove: false,


				scrollHeight: this.statusBarHeight,
				ImgUrl: this.ImgUrl,
				letter: [],

				searchValue: '',
				scrollIntoId: '',
				list: [],
				tId: null,
				searchList: [],
				showMask: false,
				disdingwei: true,
				cacheLocation: [{
					'city_name': '北京'
				}], //最近访问
				position: '', //定位获取的位置

				po_tips: '重新定位',
				hotCity: [],
				boxName: '',
				title: '',
				pre_url: app.globalData.pre_url,
			}
		},
		watch: {
			list() {
				setTimeout(() => {
					this.setList()
				}, 100)
			}
		},

		onLoad(option) {
			console.log('获取上个页面的传递的数据', option);
			this.scrollHeight = uni.getSystemInfoSync().windowHeight - parseInt(this.customBar) + 'px'
			//获取存储的最近访问
			var that = this
			that.boxName = option.name
		},
		onShow() {
			this.getCity()
		},
		methods: {
			// 清空按钮点击事件
			clearIcon() {
				this.title = "";
				this.searchChange({
					detail: {
						value: ""
					}
				});
				this.getCity()
			},
			searchChange: function(e) {
				this.title = e.detail.value;
				this.getCity()
			},
			// 获取城市
			getCity() {
				uni.showLoading({
					title: '加载中...'
				})
				const that = this
				app.get('/api/flight/getCityTree', {
					keyword: this.title,
					is_group: '1'
				}, (res) => {
					let hot = res.data.hot
					let list = res.data.list

					let letter = []
					list.forEach((item) => {
						letter.push(item.idx)
					})
					this.letter = letter;
					this.list = list;
					this.hotCity = hot
					uni.hideLoading()
				}, function(err) {
					console.error('获取配置失败', err)
				})
			},
			back() {
				uni.navigateBack()
			},
			setList() {
				uni.createSelectorQuery()
					.in(this)
					.select('#list')
					.boundingClientRect()
					.exec(ret => {
						this.winOffsetY = ret[0].top
						this.winHeight = ret[0].height
						this.itemHeight = this.winHeight / this.list.length
					})

			},
			touchStart(e) {
				this.touchmove = true
				let pageY = e.touches[0].pageY
				let index = Math.floor((pageY - this.winOffsetY) / this.itemHeight)
				if (this.list[index]) {
					this.scrollIntoId = this.list[index].idx
				}
			},
			touchMove(e) {
				let pageY = e.touches[0].pageY
				let index = Math.floor((pageY - this.winOffsetY) / this.itemHeight)
				if (this.list[index] && this.list[index].idx === this.scrollIntoId) {
					return false
				}
				if (this.list[index]) {
					this.scrollIntoId = this.list[index].idx
				}
			},
			touchEnd() {
				this.touchmove = false
				this.touchmoveIndex = -1
			},

			doneInput() {
				uni.hideKeyboard()
			},
			move(e) {
				console.log(111, e);
			},
			getId(index) {
				return this.letter[index];
			},
			query(source, text) {
				let res = [];
				var self = this;
				let len = source.length
				var text = text.toLowerCase()
				for (let i = 0; i < len; i++) {
					//单字母搜索
					if (text.length == 1 && /^[a-zA-Z]$/.test(text)) {
						let arr = []
						let idx = text.toUpperCase()
						if (idx == source[i].idx) {
							console.log(222, source[i]);
							return source[i].cities
						}
					}
					//其它搜索
					if (source[i].cities) {
						let _len = source[i].cities.length
						for (var n = 0; n < _len; n++) {
							let _item = source[i].cities[n]
							if (new RegExp('^' + text).test(_item.city_name)) {
								res.push(_item);
								continue;
							}
							if (new RegExp('^' + text).test(_item.city_pinyin)) {
								res.push(_item);
								continue;
							}
							if (new RegExp('^' + text).test(_item.py)) {
								res.push(_item);
								continue;
							}

						}
					}
				}

				return res;
			},

			isString(obj) {
				return typeof obj === 'string';
			},

			onInput(e) {
				const value = e.target.value;
				if (value !== '' && this.list) {
					const queryData = this.query(this.list, String(value).trim());
					this.searchList = queryData;
					this.disdingwei = false
				} else {
					this.searchList = [];
					this.disdingwei = true
				}
			},

			back_city(item, hasLocation = false) {

				if (this.boxName == 'from') {
					// 始发站
					console.log(3331, item);
					uni.setStorageSync('startCityInfo', item)
				} else if (this.boxName == 'to') {
					uni.setStorageSync('endCityInfo', item)

				}

				this.back()
			},
			getWarpweft() {
				console.log('0000000')
				uni.getLocation({
					type: 'gcj02',
					geocode: true,
					success: function(res) {
						console.log('当前位置：', res);
						// this.city = res.address.city || '郑州'
					}
				});
				// //自己写吧
				// var that = this
				// that.po_tips = '定位中...'
				// setTimeout(()=>{
				// 	that.po_tips = '定位失败'
				// }) 
			}
		}
	};
</script>

<style scoped lang="scss">
	.list_null{
		flex-direction: column;
		justify-content: center;
		image{
			width: 100%;
		}
		text{
			color: #b7bec7;
			font-size: 30rpx;
		}
	}
	.search_box {
		width: 100%;
		display: flex;
		background-color: #fff;
		padding: 25rpx;
		align-items: center;
		position: relative;
	}

	.close {
		position: absolute;
		right: 50rpx;
	}

	.search_box image {
		margin-right: 20rpx;
		width: 32rpx;
		height: 32rpx;
	}

	.fsmall {
		font-size: 26rpx;
	}

	.fmiddle {
		font-size: 28rpx;
	}

	.blue {
		color: #007AFF;
	}

	.bold {
		/* font-weight: 600; */
		color: #ccc;
		margin: 20rpx 70rpx 20rpx 0;
		line-height: 60rpx;
	}

	.flex {
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.mask {
		position: fixed;
		z-index: 3;
		top: 40%;
		left: 40%;
	}

	.mask-r {
		height: 120rpx;
		width: 120rpx;
		border-radius: 60rpx;
		display: flex;
		background: rgba(0, 0, 0, 0.5);
		backdrop-filter: blur(5px);
		justify-content: center;
		align-items: center;
		font-size: 40rpx;
		color: #FFFFFF
	}

	.content {
		height: 100%;
		width: 100%;
		background-color: #ffffff;
	}

	.header {
		width: 100%;
		position: relative;
		z-index: 8;
		background-color: #FFFFFF;
	}


	.back_div {
		width: 100rpx;
		height: 100%;
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.back_img {
		width: 35rpx;
		height: 35rpx;
	}

	.input {
		font-size: 26rpx;
		width: 600rpx;
		height: 60rpx;
		max-height: 60rpx;
		border-radius: 10rpx;
		background-color: #F5F5F5;
		padding-left: 20rpx;
		padding-right: 20rpx;
		box-sizing: border-box;
	}

	.title {
		font-size: 30rpx;
		color: white;
	}

	.show {
		left: 0;
		width: 100%;
		transition: left 0.3s ease;
	}

	.hide {
		left: 100%;
		width: 100%;
		transition: left 0.3s ease;
	}


	.title {
		font-size: 30rpx;
		color: white;
	}


	.letter-header {
		font-size: 28rpx;
		padding-left: 40rpx;
		box-sizing: border-box;
		display: flex;
		align-items: center;

	}

	.city-div {
		display: inline-block;
		/* width: 660rpx; */
		margin: auto;
		padding: 20rpx 0;
		/* border-bottom-width: 0.5rpx; */
		/* border-bottom-color: #ebedef; */
		/* border-bottom-style: solid; */
		/* display: flex; */
		align-items: center;
		width: 100%;
	}

	.city {
		font-size: 28rpx;
		color: #000000;
		padding-left: 30rpx;
	}

	.dingwei {
		/* 	width: 90%;
		margin: auto; */
		padding-top: 25rpx;
		box-sizing: border-box;
		margin-bottom: 26rpx;
	}

	.dingwei .grey {
		margin-bottom: 25rpx;
		margin-left: 30rpx;
	}

	.dingwei_city {
		width: 100%;
		box-sizing: border-box;
		display: flex;
		justify-content: space-between;
		background: #fff;
	}

	.dingwei_city_one {
		height: 60rpx;
		/* background-color: #F5F5F5; */
		/* border-radius: 30rpx; */
		font-size: 26rpx;
		padding: 0 20rpx;
		display: flex;
		justify-content: center;
		align-items: center;
		margin: 20rpx 20rpx 20rpx 0;
	}


	.dingweis {
		width: 32rpx;
		height: 32rpx;
	}

	.dingwei_city_zuijin {
		display: flex;
		justify-content: flex-start;
		flex-wrap: wrap;
	}

	.contents {
		/* display: flex; */
		width: 100%;
		background-color: #fff;
	}
</style>