<template>
  <view :class="['countdown', customClass]">
    <!-- 允许使用插槽自定义展示，slot props: time(毫秒)、formatted(字符串) -->
    <slot :time="remaining" :formatted="displayTime">
      <text class="time">{{ displayTime }}</text>
    </slot>
  </view>
</template>

<script>
export default {
  name: 'Countdown',
  props: {
    // 支持传入结束时间（时间戳毫秒或可被 Date.parse 解析的字符串）
    endTime: [Number, String, Date],
    // 或者直接传入倒计时时长（毫秒），两者以 endTime 优先
    duration: { type: Number, default: 0 },
    // 计时间隔，默认 1000ms
    interval: { type: Number, default: 1000 },
    // 是否自动开始
    autoStart: { type: Boolean, default: true },
    // 支持两种格式：'hh:mm:ss'（默认） 或 'dd:hh:mm:ss'
    format: { type: String, default: 'hh:mm:ss' },
    customClass: { type: String, default: '' }
  },
  data() {
    return {
      remaining: 0, // 毫秒
      timerId: null,
      initialRemaining: 0,
      startTs: null
    };
  },
  watch: {
    endTime: {
      handler() {
        this.initRemaining();
        // 立即触发一次 tick，确保旧设备能马上渲染
        this.$emit('tick', this.remaining);
      }
    },
    duration: {
      handler() {
        this.initRemaining();
        this.$emit('tick', this.remaining);
      }
    }
  },
  computed: {
    displayTime() {
      const ms = Math.max(0, this.remaining || 0);
      const totalSec = Math.floor(ms / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const minutes = Math.floor((totalSec % 3600) / 60);
      const seconds = totalSec % 60;
      const pad = (n) => (n < 10 ? '0' + n : '' + n);
      if (this.format === 'dd:hh:mm:ss') {
        return `${pad(days)}:${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
      }
      // 默认 hh:mm:ss，hours 会包含天数换算的小时数
      const hh = hours + days * 24;
      return `${pad(hh)}:${pad(minutes)}:${pad(seconds)}`;
    }
  },
  methods: {
    // 初始化剩余时间（不启动定时器）
    initRemaining() {
      // 更稳健地解析 endTime/duration（支持数字字符串）
      const parseTsVal = (v) => {
        if (v === undefined || v === null || v === '') return null;
        if (typeof v === 'number') return v;
        if (typeof v === 'string' && /^\d+$/.test(v.trim())) return Number(v.trim());
        const n = Number(v);
        if (!isNaN(n)) return n;
        const d = Date.parse(v);
        if (!isNaN(d)) return d;
        try { const dd = new Date(v).getTime(); if (!isNaN(dd)) return dd; } catch (e) {}
        return null;
      };

      const endTs = parseTsVal(this.endTime);
      if (endTs) {
        this.remaining = Math.max(0, endTs - Date.now());
        return;
      }
      if (this.duration && Number(this.duration) > 0) {
        this.remaining = Math.max(0, Number(this.duration));
        return;
      }
      this.remaining = 0;
    },
    // 开始倒计时
    start() {
      if (this.timerId) return;
      // clamp interval，避免过小导致兼容性问题
      const interval = Math.max(50, Number(this.interval) || 1000);
      // 如果还没初始化，先初始化
      if (!this.remaining) this.initRemaining();
      this.initialRemaining = this.remaining;
      this.startTs = Date.now();
      this.timerId = setInterval(() => {
        const elapsed = Date.now() - this.startTs;
        this.remaining = Math.max(0, this.initialRemaining - elapsed);
        this.$emit('tick', this.remaining);
        if (this.remaining <= 0) {
          this.stopTimer();
          this.$emit('finished');
        }
      }, interval);
      // 触发一次 tick 以便 UI 立即更新
      this.$emit('tick', this.remaining);
    },
    // 暂停
    pause() {
      if (!this.timerId) return;
      clearInterval(this.timerId);
      this.timerId = null;
      // 精确计算剩余
      if (this.startTs != null) {
        const elapsed = Date.now() - this.startTs;
        this.remaining = Math.max(0, this.initialRemaining - elapsed);
      }
      this.startTs = null;
    },
    // 重置，支持传入新的 endTime/duration
    reset(opts = {}) {
      // opts: { endTime, duration, autoStart }
      this.stopTimer();
      if (opts.endTime !== undefined) {
        // 临时覆盖计算
        let endTs = typeof opts.endTime === 'number' ? opts.endTime : Date.parse(opts.endTime);
        if (isNaN(endTs)) {
          try { endTs = new Date(opts.endTime).getTime(); } catch (e) { endTs = Date.now(); }
        }
        this.remaining = Math.max(0, endTs - Date.now());
      } else if (opts.duration !== undefined) {
        this.remaining = Math.max(0, opts.duration);
      } else {
        // 重新基于 props 初始化
        this.initRemaining();
      }
      if (opts.autoStart !== undefined ? opts.autoStart : this.autoStart) {
        // 在下一事件循环启动，保证 UI 更新
        setTimeout(() => this.start(), 20);
      }
    },
    stopTimer() {
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
      this.startTs = null;
      this.initialRemaining = 0;
    }
  },
  mounted() {
    this.initRemaining();
    if (this.autoStart) {
      // 使用 setTimeout 允许父组件在 mounted 后马上读取 $refs
      setTimeout(() => this.start(), 20);
    }
  },
  beforeDestroy() {
    this.stopTimer();
  }
};
</script>

<style scoped>
.countdown .time {
  font-size: 28rpx;
  color: var(--color1, #ff5a00);
}
</style>
