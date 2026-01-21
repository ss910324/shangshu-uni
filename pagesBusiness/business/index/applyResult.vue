<template>
    <view class="apply_result">
        <!-- 导航栏组件 -->
        <view class="nav-bar">
            <customNav :title="title" :showBackEmit="false" @goBack="goBack"></customNav>
        </view>
        <view class="apply_result_title">
            <uni-icons type="checkbox-filled" size="132" color="#E62C3B"></uni-icons>
            <text>{{ applyResult.audit_status == 1 ? '审核已通过，请在限定时间内消费进行激活' : '提交成功，等待审核' }}</text>

            <!-- 倒计时示例：仅当审核已通过时展示（截止时间 = audit_time + 24小时） -->
            <view v-if="applyResult.audit_status == 1 && applyResult.audit_time_end" class="countdown-wrap">
                <countdown ref="cd" :endTime="applyResult.audit_time_end" />
            </view>
        </view>
        <view class="btn-primary" @click="toIndex">返回</view>
        <view>

        </view>
    </view>
</template>
<script>
import customNav from '../../components/customNav/index.vue';
import Countdown from '../../components/countdown/countdown.vue'
export default {
    components: {
        customNav,
        // 引入倒计时组件，用于激活倒计时等场景
        Countdown,
    },
    data() {
        return {
            title: '申请结果',
            applyResult: {
                status: '',
                audit_status: '',
                is_active: 0,
                audit_time: '',
                // audit_time_end 存放截止时间的时间戳（毫秒）
                audit_time_end: null
            },
            demoDuration: 0
        }
    },
    onLoad(options) {
        const that = this;
        that.applyResult.status = options.type;
        that.applyResult.audit_status = options.audit_status;

        // 解析传入的 audit_time 字段（支持时间戳或可解析的时间字符串）
        const parseTs = (v) => {
            if (v === undefined || v === null || v === '') return null;
            if (typeof v === 'number') return v;
            const n = Number(v);
            if (!isNaN(n)) return n;
            const d = Date.parse(v);
            if (!isNaN(d)) return d;
            try {
                const dd = new Date(v).getTime();
                if (!isNaN(dd)) return dd;
            } catch (e) { }
            return null;
        };

        // 尝试从 options.audit_time 或 options.audit_time_ts 等字段读取
        const candidates = ['audit_time', 'audit_time_ts', 'approve_time', 'approve_time_ts'];
        let auditTs = null;
        for (const k of candidates) {
            if (options[k]) {
                const t = parseTs(options[k]);
                if (t) { auditTs = t; break; }
            }
        }
        // 如果没有直接字段，尝试 options.audit_time 在根对象（用户可能传入整个对象）
        if (!auditTs && options.audit_time) {
            let audit_time = options.audit_time
                .replace(/[\/]/g, '-')
                .replace(/\s+/, 'T')
                .replace(/(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?!([+-]\d{2}:\d{2}|Z))/, '$1+08:00'); // 添加东八区时区标识
            const t = parseTs(audit_time);
            if (t) auditTs = t;
        }


        if (auditTs) {
            // 结束时间 = audit_time + 24小时
            const endTs = auditTs + 24 * 60 * 60 * 1000;
            that.applyResult.audit_time = auditTs;
            that.applyResult.audit_time_end = endTs;
            that.demoDuration = Math.max(0, endTs - Date.now());

            // 如果审核已通过（audit_status == 1），自动启动倒计时
            if (String(that.applyResult.audit_status) === '1' && that.demoDuration > 0) {
                this.$nextTick(() => {
                    const tryStart = () => {
                        const cd = this.$refs.cd;
                        if (cd && cd.reset) {
                            cd.reset({ endTime: endTs, autoStart: true });
                        } else {
                            setTimeout(tryStart, 50);
                        }
                    };
                    tryStart();
                });
            }
        }
    },
    methods: {
        toIndex() {
            if (this.applyResult.status == 'proxy') {
                uni.navigateTo({
                    url: '/pagesBusiness/regionalAgent/index/proxyGuidance?isShow=true'
                });
            } else {
                uni.reLaunch({
                    url: '/pages/index/index'
                })
            }
        },
        goBack() {
            uni.reLaunch({
                url: '/pages/index/index'
            })
        }
    }
}
</script>
<style scoped lang="scss">
@import '../../static/style/common.css';

.apply_result {
    display: flex;
    flex-direction: column;
    align-items: center;

    .nav-bar {
        padding-left: 20rpx;
        width: 100%;
    }

    &_title {
        margin-top: 290rpx;
        display: flex;
        flex-direction: column;
        align-items: center;
        color: #333333;
    }

    .btn-primary {
        margin-top: 90rpx;
        width: 440rpx;
        height: 90rpx;
        border-radius: 232rpx;
        text-align: center;
        line-height: 90rpx;
        font-size: 28rpx;
        font-weight: bold;
    }

    .countdown-wrap {
        margin-top: 40rpx;
    }
}
</style>
