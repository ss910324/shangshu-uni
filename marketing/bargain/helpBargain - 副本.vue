<template>
	<view class="my-bargain-page">
		<!-- 顶部渐变 -->
		<view class="top-bg">
			<view class="nav" @tap="goBack"><text class="back">‹</text><text class="nav-title">我的砍价</text></view>
		</view>

		<!-- 用户与当前砍价卡 -->
		<view class="box user-box">
			<view class="user-info">
				<image class="avatar" :src="user.avatar" mode="aspectFill" />
				<text class="nickname">{{ user.nickname }}</text>
			</view>
			<view class="slogan-row">
				<text class="slogan-tag">我正在抢这个宝贝，请助我一砍之力~</text>
			</view>
			<view class="active-goods" v-if="active">
				<view class="badge">砍价中</view>
				<image class="g-thumb" :src="active.thumb" mode="aspectFill" />
				<view class="g-info">
					<view class="g-title two-line">{{ active.title }}</view>
					<view class="g-low">最低可砍至 ￥{{ fmt(active.lowPrice) }}</view>
					<view class="g-origin" v-if="active.originalPrice">原价: ￥{{ fmt(active.originalPrice) }}</view>
				</view>
			</view>
		</view>

		<!-- 砍价进度 -->
		<view class="box progress-box" v-if="active">
			<view class="section-head"><text class="line"></text><text class="txt">砍价进行中</text><text class="line"></text></view>
			<view class="countdown">
				<text class="cd-block">剩余:</text>
				<text class="cd-num">{{ remain.h }}</text><text class="cd-unit">小时</text>
				<text class="cd-num">{{ remain.m }}</text><text class="cd-unit">分</text>
				<text class="cd-num">{{ remain.s }}</text><text class="cd-unit">秒</text>
				<text class="cd-end" v-if="remain.totalMs===0">结束</text>
			</view>
			<view class="bar-wrap">
				<view class="bar-bg">
					<view class="bar-inner" :style="{ width: progressPercent+'%' }"></view>
				</view>
				<view class="bar-percent">{{ progressPercent }}%</view>
			</view>
			<view class="price-row">
				<text class="origin">¥ {{ fmt(active.originalPrice) }}</text>
				<text class="cut-to">已砍至 ¥ {{ fmt(currentPrice) }}</text>
			</view>
			<view class="action-row">
				<button class="btn buy" @tap="directBuy">直接要了</button>
				<button class="btn invite" @tap="inviteFriends">邀人帮砍</button>
			</view>
		</view>

		<!-- 砍价记录 -->
		<view class="box record-box" v-if="records.length">
			<view class="section-head"><text class="line"></text><text class="txt">砍价记录</text><text class="line"></text></view>
			<view class="record-item" v-for="r in records" :key="r.id">
				<image class="r-avatar" :src="r.avatar" mode="aspectFill" />
				<view class="r-main">
					<view class="r-top">
						<text class="r-nick">{{ r.nickname }}</text>
						<text class="r-time">{{ r.timeText }}</text>
					</view>
					<view class="r-cut">砍掉了 ￥{{ fmt(r.cutAmount) }}</view>
				</view>
			</view>
		</view>

		<view class="empty" v-if="!active && !records.length">暂无砍价，去挑选一个吧～</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			user: { avatar: 'https://img.yzcdn.cn/vant/cat.jpeg', nickname: '胖不拉几' },
			active: {
				id: 'A1',
				title: '欧莱雅(LOREAL)金致臻颜牡丹奢养牡丹精华套装大礼包装',
				thumb: 'https://img.yzcdn.cn/vant/cat.jpeg',
				originalPrice: 999.9,
				lowPrice: 699.9,
				endTime: new Date(Date.now() + 23*3600000 + 59*60000 + 59*1000).toISOString()
			},
			currentPrice: 799.9,
			records: [
				{ id:'r1', avatar:'https://img.yzcdn.cn/vant/cat.jpeg', nickname:'开心', timeText:'3分钟前', cutAmount:10 },
				{ id:'r2', avatar:'https://img.yzcdn.cn/vant/cat.jpeg', nickname:'开心', timeText:'昨天12:20', cutAmount:10 },
				{ id:'r3', avatar:'https://img.yzcdn.cn/vant/cat.jpeg', nickname:'开心', timeText:'昨天12:20', cutAmount:10 },
				{ id:'r4', avatar:'https://img.yzcdn.cn/vant/cat.jpeg', nickname:'开心', timeText:'昨天12:20', cutAmount:10 },
			],
			remain: { h:'00', m:'00', s:'00', totalMs:0 },
			timer:null
		}
	},
	computed:{
		progressPercent(){
			if(!this.active) return 0
			const { originalPrice=0, lowPrice=0 } = this.active
			const cur = this.currentPrice || originalPrice
			const totalCut = originalPrice - lowPrice
			if(totalCut <=0) return 0
			const done = originalPrice - cur
			const p = Math.min(100, Math.max(0,(done/totalCut)*100))
			return Number(p.toFixed(1))
		}
	},
	methods:{
		goBack(){ uni.navigateBack({delta:1}) },
		tick(){
			if(!this.active) return
			const end = new Date(this.active.endTime).getTime()
			const now = Date.now(); let diff = end - now; if(diff<0) diff = 0
			this.remain.totalMs = diff
			const h = Math.floor(diff/3600000)
			const m = Math.floor((diff%3600000)/60000)
			const s = Math.floor((diff%60000)/1000)
			this.remain.h = (h<10?'0':'')+h
			this.remain.m = (m<10?'0':'')+m
			this.remain.s = (s<10?'0':'')+s
			if(diff===0) this.clearTimer()
		},
		startTimer(){ this.clearTimer(); this.tick(); this.timer = setInterval(this.tick,1000) },
		clearTimer(){ if(this.timer){ clearInterval(this.timer); this.timer=null } },
		fmt(v){ const n=Number(v); return Number.isNaN(n)?v:n.toFixed(1) },
		directBuy(){ uni.showToast({title:'跳转购买', icon:'none'}) },
		inviteFriends(){ uni.showToast({title:'触发分享/邀请逻辑', icon:'none'}) }
	},
	mounted(){ this.startTimer() },
	beforeDestroy(){ this.clearTimer() }
}
</script>

<style scoped>
.my-bargain-page{ min-height:100vh; background:#f7f8fa; }
.top-bg{ height:200rpx; background:linear-gradient(180deg,#ff6f6a 0%, #ff3b2f 100%); padding:40rpx 30rpx 0; }
.nav{ display:flex; align-items:center; }
.back{ color:#fff; font-size:50rpx; margin-right:16rpx; }
.nav-title{ color:#fff; font-size:30rpx; font-weight:600; }

.box{ background:#fff; border-radius:20rpx; margin: -90rpx 24rpx 24rpx; padding:24rpx; box-shadow:0 6rpx 20rpx rgba(0,0,0,.06); }
.user-box{ margin-top:-90rpx; }
.user-info{ display:flex; flex-direction:column; align-items:center; }
.avatar{ width:120rpx; height:120rpx; border-radius:50%; background:#eee; }
.nickname{ margin-top:12rpx; font-size:26rpx; color:#111; font-weight:500; }
.slogan-row{ margin-top:16rpx; display:flex; justify-content:center; }
.slogan-tag{ background:#ffe3e1; color:#e02e24; padding:10rpx 20rpx; border-radius:40rpx; font-size:22rpx; }

.active-goods{ margin-top:24rpx; display:flex; align-items:stretch; position:relative; }
.badge{ position:absolute; left:0; top:0; transform:translateY(-50%); background:#e02e24; color:#fff; font-size:20rpx; padding:6rpx 16rpx; border-radius:999rpx; }
.g-thumb{ width:160rpx; height:160rpx; border-radius:12rpx; background:#f2f2f2; }
.g-info{ flex:1; margin-left:18rpx; min-width:0; display:flex; flex-direction:column; justify-content:center; }
.g-title{ font-size:28rpx; color:#111; font-weight:500; }
.two-line{ display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; }
.g-low{ margin-top:12rpx; font-size:24rpx; color:#e02e24; }
.g-origin{ margin-top:6rpx; font-size:22rpx; color:#999; text-decoration:line-through; }

.progress-box{ margin-top:0; }
.section-head{ margin:0 0 24rpx; display:flex; align-items:center; justify-content:center; gap:18rpx; font-size:26rpx; font-weight:600; color:#d60000; }
.section-head .line{ flex:1; height:2rpx; background:linear-gradient(90deg,#ffd3d1,#ffe8e7); border-radius:2rpx; }

.countdown{ display:flex; align-items:center; flex-wrap:wrap; gap:12rpx; font-size:22rpx; color:#333; }
.cd-num{ background:#ffefef; color:#e02e24; padding:6rpx 12rpx; border-radius:8rpx; font-size:26rpx; }
.cd-unit{ color:#666; font-size:22rpx; }
.cd-end{ color:#999; }

.bar-wrap{ margin-top:20rpx; display:flex; align-items:center; gap:16rpx; }
.bar-bg{ flex:1; height:18rpx; background:#f5dedd; border-radius:18rpx; overflow:hidden; }
.bar-inner{ height:100%; background:#e02e24; border-radius:18rpx; }
.bar-percent{ min-width:110rpx; text-align:right; font-size:22rpx; color:#e02e24; }

.price-row{ margin-top:16rpx; display:flex; justify-content:space-between; font-size:22rpx; }
.origin{ color:#999; text-decoration:line-through; }
.cut-to{ color:#e02e24; }

.action-row{ margin-top:28rpx; display:flex; gap:24rpx; }
.btn{ flex:1; height:78rpx; line-height:78rpx; border-radius:12rpx; font-size:28rpx; font-weight:600; }
.btn::after{ border:none; }
.btn.buy{ background:linear-gradient(90deg,#ffa63f,#ff7d00); color:#fff; }
.btn.invite{ background:#e02e24; color:#fff; }

.record-box{ margin-top:0; }
.record-item{ display:flex; align-items:center; padding:20rpx 0; border-bottom:1px solid #f0f0f0; }
.record-item:last-child{ border-bottom:none; }
.r-avatar{ width:72rpx; height:72rpx; border-radius:50%; background:#eee; }
.r-main{ flex:1; margin-left:20rpx; }
.r-top{ display:flex; justify-content:space-between; align-items:center; }
.r-nick{ font-size:26rpx; color:#111; }
.r-time{ font-size:22rpx; color:#999; }
.r-cut{ margin-top:8rpx; font-size:24rpx; color:#e02e24; }

.empty{ margin:80rpx 0; text-align:center; color:#999; font-size:26rpx; }
</style>
