<template>
	<view class="o-empty" :style="{ backgroundColor: bg, minHeight: height }">
		<image :style="{ width: imgSize + 'rpx', height: imgSize + 'rpx' }" :src="Img" mode="aspectFit"></image>
		<view class="text">{{text}}</view>
		<view class="slot" v-if="$slots.default"> <slot></slot> </view>
	</view>
</template>

<script>
	export default {
		name:'oEmpty',
		// #ifdef MP-WEIXIN
		options:{ virtualHost:true },
		// #endif
		props:{
			
			// img：缺省图片,可选值 error network search，支持传入图片URL，图片仅支持jpg/png/svg三种格式
			// imgSize：缺省图尺寸,
			// text：描述文字,
			// bg：背景色
            // height：组件占位最小高度，如果内容大于最小高度，组件会被内容撑高
			
			img:{
				type:String,
				default:''
			},
			imgSize:{
				type:[String,Number],
				default:''
			},
			text:{
				type:String,
				default:'暂无数据'
			},
			bg:{
				type:String,
				default:'#fff'
			},
            height:{
                type:String,
                default:'480rpx'
            }
		},
		data() {
			return {
				
			}
		},
		methods: {
			
		},
		computed: {
			Img(){
				if(['error','network','search'].includes(this.img)) return require(`../../static/${this.img}.svg`);
				else if (this.img.endsWith('.jpg') || this.img.endsWith('.png') || this.img.endsWith('.svg')) return this.img;
				else return require('../../static/empty.svg')
			}
		},
	}
</script>

<style lang="scss">
	.o-empty{
		display: flex;
		flex-direction: column;
		padding: 40rpx 0!important;
		justify-content: center;
		align-items: center;
		text-align: center;
		box-sizing: border-box;
	}
	.text{
		color:#969798;
		padding: 20rpx 0;
	}
	.slot{
		padding-top: 20rpx;
	}
</style>
