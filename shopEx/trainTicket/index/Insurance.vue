<template>
	<view class="ins_table">
		
	</view>
</template>

<script>
	export default {
		data() {
			return {
				insuranceList:[]
			}
		},
		onLoad(option) {
			if(option.insuranceList){
				console.log('获取数据==============>',JSON.parse(option.insuranceList));
				this.insuranceList = JSON.parse(option.insuranceList)
			}
		},
		methods: {
			
		}
	}
</script>

<style>

</style>
