<template>
	<view class="address-brand-container flex aItem-center">
		<view class="address flex-1" @click="onAddress">
			<text>{{ subCity(city) }} </text>
			<uni-icons type="down" size="12" :color="isMainPage?'#FFF':'#333'"></uni-icons>
		</view>
		<view class="brand flex-1">
			<uni-data-select
				v-model="value"
				:localdata="brand"
				:clear="false"
				@change="change"
				placeholder="请选择品牌"
			></uni-data-select>
		</view>
	</view>
</template>

<script>
	const app = getApp();
	export default {
		name:"AddressBrand",
		props: {
			city: {
				type: String,
				default: ''
			},
			district: {
				type: Array,
				default() {
					return []
				}
			},
			brand: {
				type: Array,
				default() {
					return []
				}
			}
		},
		data() {
			return {
				value: ""
			};
		},
		methods: {
			onAddress() {
				uni.navigateTo({
					url: "/shopEx/cityList/cityList"
				})
			},
			change() {
				this.$emit("onBrand", this.value)
			},
			subCity(str) {
				return str.includes('市') ? str.substr(0, str.length - 1) : str;
			},
		}
	}
</script>
<style scoped lang="scss">
.flex{
	align-items: center;
}
</style>