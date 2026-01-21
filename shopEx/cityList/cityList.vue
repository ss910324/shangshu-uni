<template>
	<view>
		<uni-indexed-list :options="list" :showSelect="false" @click="bindClick"></uni-indexed-list>
	</view>
</template>

<script>
import uniIndexedList from '../components/uni-indexed-list/components/uni-indexed-list/uni-indexed-list.vue'
	const app = getApp()
	export default {
		components: {
			uniIndexedList
		},
		data() {
			return {
				list: []
			}
		},
		onLoad() {
			this.getCityTree()
		},
		methods: {
			bindClick(data) {
				console.log('bindClick', data)
				app.globalData.city = data.item.name || ''
				uni.navigateBack()
			},
			getCityTree() {
				app.get('three.ApiMovie/getCities', {
					cityName: this.city,
					
				}, res => {
					console.log(res)
					if(res.code === 200) {
						this.list = res.data || []
						console.log('list', JSON.stringify(this.list))
						
					}
				})
			}
		}
	}
</script>

<style>

</style>
