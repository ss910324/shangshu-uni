<template>
    <view class="nav-title" :style="{ paddingTop: headerHeight + 'px', height: navHeight + 'px' }">
        <view v-if="isShowBack" class="nav-left-content">
            <uni-icons class="nav-title-icon" type="left" size="24" :color="titleColor" @click="goBack"></uni-icons>
        </view>
        <view v-else-if="showLocation" class="nav-left-content nav-location">
            <uni-icons class="nav-location-icon" type="location" size="18" color="#E61C2C"></uni-icons>
            <text class="nav-location-text" :style="{ color: titleColor }">{{ locationInfo }}</text>
        </view>
        <view v-else class="nav-left-placeholder"></view>

        <view class="nav-title-text" :style="{ color: titleColor }">{{ title }}</view>

        <!-- 右侧占位，确保标题完美居中 -->
        <view class="nav-right-placeholder" :class="{ 'has-content': isShowBack || showLocation }"></view>
    </view>
</template>
<script>
import { getNavbarHeight, getStatusBarHeight } from '../../utils/index'
export default {
    name: 'Header',
    props: {
        title: {
            type: String,
            default: '商务中心'
        },
        isShowBack: {
            type: Boolean,
            default: true
        },
        titleColor: {
            type: String,
            default: '#212121'
        },
        showLocation: {
            type: Boolean,
            default: false
        },
        locationInfo: {
            type: String,
            default: ''
        },
        delta: {
            type: Number,
            default: 1
        },
        showBackEmit: {
            type: Boolean,
            default: true
        },
    },
    data() {
        return {
            headerHeight: 0,
            navHeight: 0
        }
    },
    created() {
        this.$nextTick(() => {
            this.headerHeight = getNavbarHeight()
            this.navHeight = getStatusBarHeight()
        })

    },
    methods: {
        goBack() {
            if (this.showBackEmit) {
                uni.navigateBack({
                    delta: this.delta
                });
            } else {
                this.$emit('goBack')
            }
        }
    }
}
</script>
<style scoped lang="scss">
.nav-title {
    display: flex;
    align-items: center;
    box-sizing: content-box;

    .nav-left-content {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        min-width: 72rpx;
        flex-shrink: 0;
        z-index: 1;
    }

    .nav-left-placeholder {
        width: 72rpx;
        flex-shrink: 0;
    }

    .nav-right-placeholder {
        width: 0;
        flex-shrink: 0;

        .has-content {
            width: 72rpx; // 与左侧内容等宽，确保标题居中
        }
    }

    .nav-title-icon {
        flex-shrink: 0;
    }

    .nav-location {
        line-height: 32rpx;
        width: auto;
        padding-right: 10rpx;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .nav-location-icon {
        margin-right: 6rpx;
        margin-left: 12rpx; // 添加左侧间距
    }

    .nav-location-text {
        font-size: 24rpx;
        max-width: 250rpx;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    &-text {
        font-size: 36rpx;
        font-weight: 500;
        flex: 1;
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        z-index: 0;
    }

    .nav-location-icon {
        margin-top: 4rpx;
    }
}
</style>