<template>
    <view class="logistics">
        <view class="logistics-header">
            <text v-if='logisticsInfo.logistics_company'>物流公司：{{ logisticsInfo.logistics_company || '' }}</text>
            <text v-if='logisticsInfo.logistics_no'>物流单号：{{ logisticsInfo.logistics_no || '' }}</text>
        </view>
        <uni-steps :options="optionsList" active-color="#E62C3B" :active="active" direction="column" />
    </view>
</template>

<script>
import { getOrderLogisticsApi } from '../../api/jdShopApi'
export default {
    data() {
        return {
            order_no: '',  //订单编号
            optionsList:[],
            active: 0,
            logisticsInfo: {}
        }
    },
    onLoad(options) {
        this.order_no = options.order_no
        this.getLogisticsInfo()
    },
    onShow() {
    },

    methods: {
        getLogisticsInfo() {
            const that=this
            getOrderLogisticsApi({ order_no: this.order_no }).then(res => {
                if (res.code == 200) {
                    that.logisticsInfo = res.data || {}
                    that.optionsList= res.data.raw_data.ziyingShowResult.map(item=>{
                        return {
                            title: item.content,
                            desc: this.formatMsgTime(item.msgTime)
                        }
                    })
					that.active=that.optionsList.length-1
					console.log(that.optionsList,'that.optionsList');
                }
            }).catch(err => {
               uni.showToast({ title: err.message||'获取物流信息失败', icon: 'none' })
            });
        },
		// 格式化京东返回的时间戳 msgTime
		formatMsgTime(msgTime) {
			if (!msgTime) return ''
			let ts = Number(msgTime)
			if (!ts) return msgTime
			// 10 位时间戳按秒处理，13 位按毫秒处理
			if (ts < 1e12) ts = ts * 1000
			const d = new Date(ts)
			const pad = n => (n < 10 ? '0' + n : '' + n)
			return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
		}
    },
}
</script>

<style lang='scss' scoped>
    .logistics{
        min-height: 100vh;
        background-color: #fff;
        padding: 20rpx;
    }
.logistics-header{
    display: flex;
    flex-direction: column;
    padding: 20rpx;
}
.status-btn {
		/* #ifndef APP-NVUE */
		display: flex;
		/* #endif */
		flex-direction: row;
		align-items: center;
		justify-content: center;
		height: 92rpx;
		margin: 30rpx;
		background-color: #007AFF;
	}

	.example-body {
		/* #ifndef APP-NVUE */
		display: block;
		/* #endif */
		padding: 15px;
		flex-direction: row;
	}
</style>