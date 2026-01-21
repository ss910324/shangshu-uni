<template>
    <view class="header-title">
        <text class="fs-28 color-212 header-title-text">{{ title }}</text>
        
        <!-- 右侧操作插槽，优先级高于默认日期切换 -->
        <slot name="right-actions"></slot>
        
        <!-- 默认日期切换，仅当没有提供插槽内容时显示 -->
        <template v-if="!hasRightActions && showDateSwitch">
            <view class="date-switch">
                <text class="date-tab" :class="{ active: personalTimeRange === 'day' }"
                    @click="switchDateTab('day')">日</text>
                <text class="date-tab" :class="{ active: personalTimeRange === 'month' }"
                    @click="switchDateTab('month')">月</text>
            </view>
        </template>
    </view>
</template>

<script>
export default {
    props: {
        title: {
            type: String,
            default: ''
        },
        showDateSwitch: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            personalTimeRange: 'day',
            hasRightActions: false
        }
    },
    mounted() {
        // 检查是否存在插槽内容
        this.$nextTick(() => {
            this.hasRightActions = this.$slots['right-actions'] && this.$slots['right-actions'].length > 0;
        });
    },
    updated() {
        // 动态监听插槽内容变化
        this.hasRightActions = this.$slots['right-actions'] && this.$slots['right-actions'].length > 0;
    },
    methods: {
        switchDateTab(timeRange) {
            this.personalTimeRange = timeRange;
            this.$emit('switchDateTab', this.personalTimeRange)
        }
    }
}
</script>

<style scoped lang="scss">
@import '../../static/style/common.css';

.header-title {
    height: 80rpx;
    border-radius: 16rpx 16rpx 0 0;
    opacity: 1;
    background: linear-gradient(90deg, #ffe3e5 0%, #ffffff 100%);
    display: flex;
    align-items: center;
    justify-content: space-between;

    &-text::before {
        margin: 0 10rpx -2rpx 20rpx;
        content: '';
        display: inline-block;
        width: 4rpx;
        height: 26rpx;
        background: #e61c2c;
    }

    .date-switch {
        margin-right: 20rpx;
        display: flex;
        align-items: center;
        .date-tab {
            width: 58rpx;
            height: 50rpx;
            border-radius: 6rpx;
            background: #f7f7f7;
            color: #999999;
            font-size: 26rpx;
            line-height: 50rpx;
            text-align: center;
            margin-right: 10rpx;
        }

        .active {
            background: #e61c2c;
            color: #fff;
        }
    }

}
</style>
