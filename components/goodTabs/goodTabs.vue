<template>
  <view class="good-tabs">
    <scroll-view class="tabs-scroll" scroll-x="true" scroll-with-animation>
      <view class="tabs">
        <view v-for="(tab, idx) in tabs" :key="tab.category_id || idx" class="tab-wrapper">
          <view :class="['tab-item', { active: isActive(tab, idx) }]" @tap="onTap(tab,idx)">
            <text class="tab-text">{{ tab.label || tab.category_name || tab }}</text>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
export default {
  name: 'GoodTabs',
  props: {
    tabs: {
      type: Array,
      default() {
        return ['精选', '美妆个护', '家居百货', '食品酒水', '母婴用品']
      }
    },
    // active 可以是索引（Number）或 id/value（String/Number）
    active: {
      type: [Number, String],
      default: 0
    }
  },
  data() {
    return {
      internalActive: this.active
    }
  },
  watch: {
    active(val) {
      this.internalActive = val
    }
  },
  methods: {
    isActive(tab, idx) {
      if (typeof this.internalActive === 'number') return this.internalActive === idx
      const key = tab.category_id ?? tab.value ?? tab
      return String(key) === String(this.internalActive)
    },
    onTap(tab, idx) {
      // 容错：有时父组件异步传入或运行时渲染差异可能导致传入的 tab 为空对象
      const tapped = (tab && Object.keys(tab).length) ? tab : (this.tabs && this.tabs[idx]) || tab
      if (!tapped) {
        console.warn('goodTabs onTap: tapped item is empty, index=', idx)
      }
      const key = tapped && (tapped.category_id ?? tapped.value ?? idx)
      this.internalActive = (typeof this.active === 'number') ? idx : (tapped && (tapped.category_id ?? tapped.value ?? key))
      // 更详细的事件数据，便于上层组件调试
      this.$emit('change', { tab: tapped, index: idx, key: key })
      this.$emit('update:active', this.internalActive)
    }
  }
}
</script>

<style scoped lang="scss">
.good-tabs {
  background: transparent;
}
.tabs-scroll {
  white-space: nowrap;
}
.tabs {
  display: flex;
  align-items: center;
  padding: 12rpx 10rpx;
}
.tab-wrapper { display: inline-flex; }
.tab-item {
  padding: 12rpx 20rpx;
  margin-right: 12rpx;
  border-radius: 30rpx;
  background: transparent;
}
.tab-text {
  font-size: 28rpx;
  color: #999;
}
.tab-item.active .tab-text {
  color: #e02e24;
  font-weight: 700;
}
</style>
