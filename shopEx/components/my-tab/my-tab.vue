<template>
	<view class="my-tab-wrapper clearfix">
		<view class="col" :class="index === currentIndex ? 'active' : ''" v-for="(item, index) in data" :key="index" @click="onSelected(index)" :style="'width:'+ 1/data.length * 100 + '%'">
			<view class="text">
				{{item}}
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		props: {
			data: {
				type: Array,
				default() {
					return []
				}
			},
			currentIndex: {
				type: Number,
				default: 0
			}
		},
		name: 'my-tab',
		data() {
			return {
				
			}
		},
		methods: {
			onSelected(index) {
				this.$emit('onSelectedTabs', index)
			}
		}
	}
</script>

<style scoped lang="scss">
	.my-tab-wrapper{
		background-color: #ffffff;
		border-bottom: 1px solid #eeeeee;
	}
	.my-tab-wrapper .col{
		padding: 24rpx 30rpx;
		float: left;
		text-align: center;
		box-sizing: border-box;
		font-size: 28rpx;
		position: relative
	}
	.my-tab-wrapper .active{
		color: #E61C2C;
	}
	.my-tab-wrapper .active::after{
		content: "";
		position: absolute;
		left: 0;
		bottom: 0;
		width:100%;
		height:0;
		border: 1px solid #E61C2C;
		transform: scaleX(0.3);
	}
</style>