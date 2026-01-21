<template>
	<view class="page">
		<view class="container">
			<view class="subtitle">尊敬的用户&nbsp;&nbsp;ID {{ business.member_id||'' }}</view>
			<view class="desc">更精准的为您服务</view>

			<view class="form">
				<view class="row">
					<view class="label">手机号</view>
					<input class="input" v-model="business.phone" />
				</view>

				<view class="row">
					<view class="label">姓名</view>
					<input class="input" placeholder="请输入" v-model="business.name" />
				</view>

				<view class="row">
					<view class="label">区域<text class="color-red"> *</text></view> 
				<view class="row-flex">
					<RegionSelector :provinceList="citylistData" :defaultRegion="defaultRegion" @Change="handleRegionChange" @change="handleRegionChange" />
				</view>
				</view>
			</view>

			<button class="submit" @click="submit">提交</button>
		</view>
	</view>
</template>

<script>
import RegionSelector from "@/components/RegionSelector/index.vue";
import { cityList } from "../../utils/index.js";
import { businessSave  } from "../../api/business.js";
import {getMyInfo} from "../../utils/postCommonData.js";
export default {
	components: {
		RegionSelector, // 注册子组件
	},
	data() {
		return {
			provinceIndex: 0,
			cityIndex: 0,
			areaIndex: 0,
			citylistData: [],
			business: {},
			defaultRegion: [],
			user_info: {},
			submitting: false,
		}
	},
	onShow () {
		this.fetchCityList();
		this.getInfo();
	},
	methods: {
		getInfo(){
			getMyInfo().then(res=>{
				if(res){
					this.business=res.business || {};
					// 设置默认回显区域（若存在 province_code 等）
					if(this.business && (this.business.province_code || this.business.city_code || this.business.district_code)){
						this.defaultRegion = [this.business.province_code || '', this.business.city_code || '', this.business.district_code || '']
						// 同步显示文本
						this.business.area = this.business.province_code ? [this.business.province_code, this.business.city_code, this.business.district_code].filter(item=>item).join("/") : ''
					}
					console.log(this.business,'business');
				}
			})
		},
		async fetchCityList() {
			try {
				this.citylistData = await cityList();
			} catch (error) {
				console.error('获取城市列表失败:', error);
			}
		},
		handleRegionChange({ province, city, district }) {
			if (province !== undefined) {
				this.business.province_code = province;
			}
			if (city !== undefined) {
				this.business.city_code = city;
			}
			if (district !== undefined) {
				this.business.district_code = district;
			}
			// 更新区域显示文本，仅当省选择时更新
			this.business.area = province
				? [province, city, district].filter((item) => item).join("/")
				: "";
		},
		submit() {
			if (!this.business.province_code) {
				return uni.showToast({ title: "请选择省份", icon: "none" });
			}
			if (!this.business.city_code) {
				return uni.showToast({ title: "请选择城市", icon: "none" });
			}
			if (!this.business.phone) {
				return uni.showToast({ title: "请输入手机号", icon: "none" });
			}
			this.submitting = true;
			this.business.is_apply=2; // 标记为已提交完善资料
			businessSave(this.business).then(
				(res) => {
					this.submitting = false;
					if (res && (res.code == 200 || res.code === 1)) {
						// 跳转到结果页
						setTimeout(() => {
							uni.navigateBack();
						}, 600);
					} else {
						this.submitting = false;
						uni.showToast({
							title: (res && res.message) || "提交失败",
							icon: "none",
						});
					}
				},
				(err) => {
					this.submitting = false;
					uni.showToast({ title: err.message, icon: "none" });
				}
			);
		}
	}
}
</script>

<style scoped>
.page {
	padding: 20rpx;
	min-height: 100vh;
}

.container {
	max-width: 680rpx;
	margin: 0 auto;
}

.title {
	font-size: 36rpx;
	font-weight: 700;
	margin-top: 20rpx;
}

.subtitle {
	margin-top: 18rpx;
	color: #333;
	font-size: 24rpx;
}

.desc {
	margin-top: 6rpx;
	color: #666;
	font-size: 22rpx;
}

.form {
	margin-top: 40rpx;
}

.row {
	display: flex;
	align-items: center;
	margin-bottom: 26rpx;
}

.label {
	width: 100rpx;
	color: #333;
	font-size: 24rpx;
}

.value {
	color: #333;
	font-size: 24rpx;
}

.input {
	flex: 1;
	height: 70rpx;
	border: 1rpx solid #ddd;
	background-color: #fff;
	padding: 0 12rpx;
	font-size: 22rpx;
	border-radius: 8rpx;
}

.picker {
	flex: 1;
	height: 56rpx;
	line-height: 56rpx;
	border: 1rpx solid #eee;
	padding: 0 12rpx;
	color: #666;
}

.submit {
	position: fixed;
	box-sizing: border-box;
	bottom:calc(env(safe-area-inset-bottom) + 70rpx)  ;
	margin-top: 20%;
	width:calc(100% - 70rpx);
	height: 64rpx;
	color: #fff;
	border-radius: 80rpx;
	font-size: 26rpx;
	background: #E61C2C !important;
}
.row-flex{
	flex: 1;
}
.color-red{
	color: red;
}
</style>
