<template>
    <div>
        <view class="xieyibox-content">
            <view style="padding: 20px;">
                <view style="font-size:28rpx;margin:20rpx 0;color:#333">手机号</view>
                <view class="phone">
                    <input type="text" class="input_val" placeholder="请输入手机号" v-model="bindPhone" />
                </view>
                <view style="font-size:28rpx;margin:20rpx 0;color:#333">验证码</view>
                <view class="phone">
                    <input type="text" class="input_val" placeholder="请输入验证码" v-model="code" />
                    <view :class="['get-code', { disabled: isSending }]" @tap="getVerificationCode">{{ isSending ? countdown + 's' : '获取验证码' }}</view>
                </view>
                <view class="action">
                    <view class="but-class" @tap="submitBindPhone"> 绑定并登录</view>
                    <view class=" cancle" @tap="closeBindPhoneModal">取消</view>
                </view>
            </view>
        </view>
    </div>
</template>

<script>
const app = getApp();
// import code from 'uview-ui/libs/config/props/code';
import { setToken } from '../../utils/auth.js';
import { getVerificationCode } from '../../api/index.js';
export default {
    data() {
        return {
            bindPhone: '',
            openid: '',
            code: '',
            showBindPhoneModal: false,
            frompage: '/pages/index/index',
            // 验证码发送与倒计时
            isSending: false,
            countdown: 0,
            timer: null,
        };
    },
    created() {

    },
    mounted() {

    },
    beforeDestroy() {
        // 清理倒计时定时器，防止内存泄漏
        try { this.clearCountdown && this.clearCountdown() } catch (e) { }
    },
    onLoad(options) {
        if (options.openid) {
            this.openid = options.openid;
        }
    },
        methods: {
            submitBindPhone() {
                const that = this;
                if (!that.bindPhone) return app.error('请输入手机号');
                if (!app.isPhone(that.bindPhone)) return app.error('请输入正确的手机号');
                if (!that.openid) return app.error('未获取到 openid，请重试授权');
                uni.showLoading({ title: '绑定中' });
                app.post('/api/official/phoneAuth', { openid: that.openid, phone: that.bindPhone,verify_code:this.code }, (res) => {
                    uni.hideLoading();
                    if (res && (res.code === 200 || res.status === 1)) {
                        app.success(res.message || '绑定成功');
                        if (res.data?.token) setToken(res.data.token);
                        if (res.data?.member) uni.setStorageSync('user_info', res.data.member);
                        setTimeout(() => { uni.switchTab({ url: that.frompage }); }, 500);
                    } else {
                        uni.showToast({ title: res.message || '绑定失败', icon: 'none' });
                    }
                });
            },
            closeBindPhoneModal() {
                uni.switchTab({ url: this.frompage });
            },
            getVerificationCode() {
                const that = this;
                if (that.isSending) return; // 防止重复点击
                if (!that.bindPhone) return app.error('请输入手机号');
                if (!app.isPhone(that.bindPhone)) return app.error('请输入正确的手机号');
                // 调用接口发送验证码
                getVerificationCode({ mobile: that.bindPhone, type: 'bind_phone' }).then((res) => {
                    if (res.code === 200) {
                        app.success('验证码已发送，请注意查收');
                        // 启动 60 秒倒计时
                        that.startCountdown(60);
                    } else {
                        app.error(res.message || '验证码发送失败，请重试');
                    }
                }).catch((err) => {
                    console.error('getVerificationCode error', err);
                    app.error('验证码发送异常，请重试');
                });
            },
            startCountdown(seconds) {
                const that = this
                if (that.timer) clearInterval(that.timer)
                that.countdown = seconds || 60
                that.isSending = true
                that.timer = setInterval(() => {
                    that.countdown -= 1
                    if (that.countdown <= 0) {
                        that.clearCountdown()
                    }
                }, 1000)
            },

            clearCountdown() {
                if (this.timer) {
                    clearInterval(this.timer)
                    this.timer = null
                }
                this.isSending = false
                this.countdown = 0
            },
        }
    }
</script>

<style lang='scss' scoped>
.phone{
    margin-top: 20rpx;
    margin: auto;
    position: relative;
    height: 70rpx;
    line-height: 70rpx;
    background: #fff;
    border-radius: 6px;
}
.input_val{
    width: 100%;
    height: 70rpx;
    line-height: 70rpx;
    padding: 0 20rpx;
    font-size: 28rpx;
    border: none;
    outline: none;
}
.action{
    margin-top: 80rpx;
}
.but-class{
    width: 100%;
    text-align: center;
    line-height: 70rpx;
    background: #d73234;
    color: #fff;
    border-radius: 56px;
}
.cancle{
    text-align: center;
    color: #999;
    margin-top: 20rpx;
}

.get-code{
    position: absolute;
    right: 20rpx;
    top: 0;
    height: 70rpx;
    line-height: 70rpx;
    padding: 0 16rpx;
    color: #d73234;
    font-size: 28rpx;
}
.get-code.disabled{
    color: #999;
    pointer-events: none;
    opacity: 0.8;
}
</style>