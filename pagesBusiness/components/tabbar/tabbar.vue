<template>
  <view class="tabbar-container">
    <view class="tabbar-wrapper">
          <view
            v-for="(item, index) in tabItems"
            :key="item.path || item.text || index"
            class="tabbar-item"
            :class="{ 'active': currentIndex === index }"
            @click="switchTab(index)"
          >
            <view class="tabbar-icon">
              <image
                :src="getIconSrc(item, index)"
                mode="scaleToFill"
              />
            </view>
            <view class="tabbar-text" :style="{ color: currentIndex === index ? activeColor : inactiveColor }">
              {{ item.text }}
            </view>
          </view>
    </view>
  </view>
</template>

<script>
import { baseURL } from '@/common/comUrl.js'
export default {
  name: 'tabbar',
  emits: ['change', 'update:current'],
  props: {
    // 导航项数据
    tabItems: {
      type: Array,
      default: () => [
        {
          text: '首页',
          icon: '/business/image/tabbars/home.png',
          activeIcon: '/business/image/tabbars/home_active.png',
          path: '/pagesBusiness/business/index/index',
          iconSize: 24
        },
        {
          text: '商学院',
          icon: '/business/image/tabbars/school.png',
          activeIcon: '/business/image/tabbars/school_active.png',  
          path: '/pagesBusiness/business/businessSchool/index',
          iconSize: 24
        },
        {
          text: '品创中心',
          icon: '/business/image/tabbars/pingchuang.png',
          activeIcon: '/business/image/tabbars/pingchuang_active.png',  
          path: '/pagesBusiness/brandInnovation/index',
          iconSize: 24
        },
        {
          text: '店铺',
          icon: '/business/image/tabbars/shop.png',
          activeIcon: '/business/image/tabbars/shop_active.png',
          path: '/pagesBusiness/business/shop/index',
          iconSize: 24
        },
        {
          text: '我的',
          icon: '/business/image/tabbars/mine.png',		
          activeIcon: '/business/image/tabbars/mine_active.png',
          path: '/pagesBusiness/business/mine/index',
          iconSize: 24
        }
      ]
    },
    // 当前选中的索引
    current: {
      type: Number,
      default: 0
    },
    // 激活颜色
    activeColor: {
      type: String,
      default: '#e61c2c'
    },
    // 非激活颜色
    inactiveColor: {
      type: String,
      default: '#999999'
    },
    // 是否显示
    show: {
      type: Boolean,
      default: true
    },
    // 是否显示安全区域
    safeArea: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      currentIndex: this.current,
      baseURL: baseURL,
    };
  },
  watch: {
    current: function(newVal) {
      this.currentIndex = newVal;
    }
  },
  methods: {
    // 切换标签
    switchTab(index) {
      const item = this.tabItems[index];
      if (!item || index === this.currentIndex) return;
      
      this.currentIndex = index;
      // 发送切换事件
      this.$emit('change', index, item);
      // 支持 v-model:current
      this.$emit('update:current', index);
      
      // 如果有路径，则进行页面跳转
      if (item.path) {
        // 使用navigateTo代替switchTab，因为pages.json中没有配置全局tabBar
        uni.reLaunch({
          url: item.path
        });
      }
    },
    // 获取图标地址（支持 baseURL 拼接）
    getIconSrc(item, index) {
      const icon = (this.currentIndex === index ? item.activeIcon : item.icon) || '';
      // 如果已经是完整 url，则直接返回
      if (/^https?:\/\//.test(icon)) return icon;
      return (this.baseURL || '') + icon;
    }
  }
}
</script>

<style lang="scss" scoped>
.tabbar-container {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  z-index: 9999;
  background-color: #ffffff;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
  /* 添加背景遮罩确保完全覆盖 */
  background-image: linear-gradient(0deg, rgba(255, 255, 255, 1), rgba(255, 255, 255, 1));
  backdrop-filter: blur(0px);
}

.tabbar-wrapper {
	padding-top: 10rpx;
  display: flex;
  flex-direction: row;
  justify-content: space-around;
  align-items: center;
  padding-bottom: env(safe-area-inset-bottom); /* 适配iPhone X等设备 */
  min-height: 100rpx;
}

.tabbar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  height: 100%;
  transition: all 0.3s;
}

.tabbar-icon {
  margin-bottom: 8rpx;
  width: 48rpx;
  height: 48rpx;
  image {
    width: 100%;
    height: 100%;
  }
}

.tabbar-text {
  font-size: 24rpx;
}
</style>
