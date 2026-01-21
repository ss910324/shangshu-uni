<template>
    <view class="proxy-query">
        <!-- 代理信息卡片 -->
        <view class="info-card">
            <!-- 区域标题 -->
            <view class="info-header">
                <text class="info-label">{{  proxyInfo.city_area ? proxyInfo.province_area.name + proxyInfo.city_area.name : proxyInfo.province_area.name}}代理查询</text>
            </view>
            <!-- 代理信息列表 -->
            <view class="info-list">
                <view class="info-title">
                    <text class="info-label">代理区域规模费用：</text>
                </view>

                <view class="info-item">
                    <text class="info-label">社会消费品零售总额：</text>
                    <text class="info-value">¥{{ proxyInfo.consumption.social_consumption_total||0}}</text>
                </view>

                <view class="info-item">
                    <text class="info-label">规模级别：</text>
                    <text class="info-value">{{ proxyInfo.consumption.scale_level||0 }}</text>
                </view>

                <view class="info-item">
                    <text class="info-label">服务组织中心架构人数：</text>
                    <text class="info-value">{{ proxyInfo.consumption.number||0 }}</text>
                </view>
            </view>
        </view>
    </view>
</template>

<script>
import { getAreaAgentInfo } from '../../utils/postCommonData.js'
const app = getApp()
export default {
    name: 'ProxyQuery',
    data() {
        return {
            title: '区域代理查询',
            proxyInfo: { }
        }
    },
    onLoad(options) {
       this.getProxyInfo()
    },
    onPullDownRefresh() {
        this.getProxyInfo()
    },
    methods: {
        getProxyInfo() {
            const parmas = {
                aid: 1
            }
            getAreaAgentInfo(parmas).then(res => {
                uni.stopPullDownRefresh();
                this.proxyInfo = res || {}
            })
        }
    }
}
</script>

<style scoped lang="scss">
.proxy-query {
    min-height: 100vh;
    background-color: #f7f7f7;
    padding-bottom: 40rpx;
    line-height: 1;
}

.info-header {
    padding-left: 30rpx;
    height: 80rpx;
    line-height: 80rpx;
    border-radius: 16rpx 16rpx 0 0;
    background: linear-gradient(90deg, #ffe3e5 0%, #ffffff 100%);
    font-size: 32rpx;
    font-weight: 700;
}

.info-card {
    margin: 20rpx 30rpx 0;
    background-color: #fff;
    border-radius: 16rpx;

}

.info-list {
    padding: 30rpx;
}

.info-title {
    font-size: 30rpx;
    font-weight: 700;
    margin-bottom: 30rpx;
    color: #212121;
}

.info-item {
    display: flex;
    align-items: center;
    margin-top: 30rpx;
    font-size: 28rpx;
    color: #666666;
}
</style>