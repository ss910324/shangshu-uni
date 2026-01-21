<template>
    <view class="floating-home-button" 
          :style="{'left': `${buttonX}rpx`, 'top': `${buttonY}rpx`}"
          @touchstart="touchStart"
          @touchmove="touchMove"
          @touchend="touchEnd"
          @tap="handleTap">
        <view class="button-icon">
            <text class="iconfont icon-home">回到
            首页</text>
        </view>
    </view>
</template>

<script>
export default {
    name: 'floatingHomeButton',
    data() {
        return {
            // 按钮初始位置
            buttonX: 620, // 靠右30rpx（750-100-30）
            buttonY: 900, // 距离底部15vh
            // 触摸起始位置
            startX: 0,
            startY: 0,
            // 是否正在拖动
            isMoving: false,
            // 拖动阈值，超过这个距离才视为拖动而不是点击
            dragThreshold: 5
        };
    },
    onLoad() {
        // 初始化位置
        this.initPosition();
    },
    methods: {
        // 初始化位置
        initPosition() {
            // 根据屏幕高度计算初始Y位置
            const systemInfo = uni.getSystemInfoSync();
            const screenHeight = systemInfo.windowHeight;
            // 底部保留15vh空间
            this.buttonY = (screenHeight * 0.85) * 2; // 转换为rpx
        },
        
        // 触摸开始
        touchStart(e) {
            const touch = e.touches[0];
            this.startX = touch.clientX;
            this.startY = touch.clientY;
            this.isMoving = false;
        },
        
        // 触摸移动
        touchMove(e) {
            if (!this.isMoving) {
                // 判断是否超过拖动阈值
                const touch = e.touches[0];
                const deltaX = Math.abs(touch.clientX - this.startX);
                const deltaY = Math.abs(touch.clientY - this.startY);
                if (deltaX > this.dragThreshold || deltaY > this.dragThreshold) {
                    this.isMoving = true;
                }
            }
            
            if (this.isMoving) {
                // 阻止页面滚动
                e.stopPropagation();
                
                const touch = e.touches[0];
                // 获取系统信息，计算边界
                const systemInfo = uni.getSystemInfoSync();
                const screenWidth = systemInfo.windowWidth * 2; // 转换为rpx
                const screenHeight = systemInfo.windowHeight * 2; // 转换为rpx
                const buttonSize = 100; // 按钮尺寸100rpx
                
                // 计算新位置，确保在屏幕范围内
                let newX = touch.clientX * 2 - buttonSize;
                let newY = touch.clientY * 2 - buttonSize;
                
                // 边界限制
                newX = Math.max(0, Math.min(screenWidth - buttonSize, newX));
                newY = Math.max(0, Math.min(screenHeight - buttonSize, newY));
                
                this.buttonX = newX;
                this.buttonY = newY;
            }
        },
        
        // 触摸结束
        touchEnd() {
            this.isMoving = false;
        },
        
        // 处理点击
        handleTap() {
            if (!this.isMoving) {
                this.goToHome();
            }
        },
        
        // 回到首页
        goToHome() {
            // 使用uni-app的导航API返回首页
            uni.switchTab({
                url: '/pages/index/index'
            });
        }
    }
}
</script>

<style scoped>
.floating-home-button {
    position: fixed;
    z-index: 9999;
    width: 100rpx;
    height: 100rpx;
    border-radius: 50%;
    background-color: #E62C3B;
    display: flex;
    justify-content: center;
    align-items: center;
    animation: pulse 2s infinite;
    touch-action: none; /* 防止触摸时的默认行为 */
    cursor: move; /* 显示可拖动的鼠标样式 */
    user-select: none; /* 防止拖动时选中文字 */
    box-sizing: border-box;
    padding: 8rpx;
}

.button-icon {
    display: flex;
    justify-content: center;
    align-items: center;
}

.iconfont {
    line-height: 40rpx;
    text-align: center;
    font-size: 28rpx;
    color: #ffffff;
    white-space: pre-line; /* 确保换行符生效 */
    display: block; 
}


/* 简单的呼吸动画效果 */
@keyframes pulse {
    0% {
        box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.2);
    }

    50% {
        box-shadow: 0 4rpx 12rpx rgba(145, 2, 2, 0.4), 0 0 20rpx rgba(168, 2, 2, 0.2);
    }

    100% {
        box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.2);
    }
}

/* 点击效果 */
.floating-home-button:active {
    transform: scale(0.9);
    transition: transform 0.2s;
}
</style>