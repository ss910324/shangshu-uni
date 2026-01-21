<template>
  <view>
    <view
      class="jd-navbar"
      :class="{ fixed }"
      :style="{
        background: background,
        paddingTop: statusBarHeight + 'px'
      }"
    >
      <view class="jd-navbar__content" :style="{ height: navBarHeight + 'px' }">
        <view class="jd-navbar__left">
          <view v-if="showBack" class="jd-navbar__back" @click="handleBack">
            <uni-icons type="left" size="22" color="#fff" />
          </view>
        </view>

        <view class="jd-navbar__title" :style="titleStyle">{{ title }}</view>

        <view class="jd-navbar__right">
          <slot name="right">
            <!-- <view class="jd-navbar__pill">
              <view class="pill-btn" @click="$emit('more')">
                <text class="pill-dots">•••</text>
              </view>
              <view class="pill-btn" @click="$emit('action')">
                <uni-icons type="scan" size="18" color="#111" />
              </view>
            </view> -->
          </slot>
        </view>
      </view>
    </view>

    <!-- 可选占位，避免 fixed 时内容被遮挡 -->
    <view v-if="fixed && placeholder" :style="{ height: totalHeight + 'px' }" />
  </view>
</template>

<script>
import { getStatusBarHeight, getNavbarHeight } from '../common/setting.js'

export default {
  name: 'JDNavBar',
  props: {
    title: { type: String, default: '自营购物' },
    showBack: { type: Boolean, default: true },
    background: { type: String, default: 'transparent' },
    fixed: { type: Boolean, default: true },
    placeholder: { type: Boolean, default: true },
    titleStyle: { type: Object, default: () => ({}) }
  },
  data() {
    return {
      statusBarHeight: 0,
      navBarHeight: 44
    }
  },
  computed: {
    totalHeight() {
      return this.statusBarHeight + this.navBarHeight
    }
  },
  created() {
    try {
      const sbh = getStatusBarHeight()
      const nbh = getNavbarHeight()
      this.statusBarHeight = Number(sbh) || 0
      this.navBarHeight = Number(nbh) || 44
    } catch (e) {
      this.statusBarHeight = 0
      this.navBarHeight = 44
    }
  },
  methods: {
    handleBack() {
      if (this.$listeners && this.$listeners.back) {
        this.$emit('back')
      } else {
        uni.navigateBack({ delta: 1 })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.jd-navbar {
  width: 100%;
  color: #fff;
  &.fixed {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 1000;
  }
}

.jd-navbar__content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 10px;
}

.jd-navbar__left,
.jd-navbar__right {
  width: 88rpx; /* 约 44px：与右侧占位相当，便于标题居中 */
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.jd-navbar__right {
  justify-content: flex-end;
}

.jd-navbar__back {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.jd-navbar__title {
  flex: 1;
  text-align: center;
  font-size: 16px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.jd-navbar__pill {
  background: #fff;
  border-radius: 22px;
  height: 30px;
  padding: 0 4px;
  display: flex;
  align-items: center;
  gap: 2px;
}

.pill-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pill-dots {
  color: #111;
  font-size: 18px;
  line-height: 1;
}
</style>
