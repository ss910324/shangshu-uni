<template>
	<view class="content">
		<!-- 在页面中渲染文本 -->
		<view class="task-rule-content" v-html="formatTaskRuleText(task_ruleText)"></view>
	</view>
</template>

<script>
	var app = getApp();
	export default {
		data() {
			return {
				task_ruleText: ''
			}
		},
		onLoad: function() {
			this.getdata();
		},
		methods: {
			// 格式化规则文本，处理换行符
			formatTaskRuleText(text) {
				if (!text) return '';
				// 将 ↵ 替换为 <br>，同时保留原有的 </br>（可统一为 <br>）
				return text.replace(/↵/g, '<br>').replace(/<\/br>/g, '<br>');
			},
			getdata() {
				var that = this;
				app.post('ApiMy/invitationTaskDetail', {}, (res) => {
					if (res.status == 200) {
						that.task_ruleText = res.data.task_rule_text

					} else {
						uni.showToast({
							title: res.message,
							icon: 'none'
						});
					}
				}, (err) => {
					console.error('获取任务失败', err);
				});
			}
		}

	}
</script>

<style scoped>
	.content {
		padding: 30rpx;
		padding-top: 0;
		line-height: 1.8;
		font-size: 28rpx;
	}

	.task-rule-content {
		/* 确保换行生效 */
		white-space: pre-line;
		/* 文本缩进（根据原文本的空格调整） */
		padding: 20rpx 30rpx;
		/* 内边距 */
		line-height: 1.8;
		/* 行高，提升可读性 */
		font-size: 28rpx;
		/* 字体大小 */
		color: #333;
		/* 文本颜色 */
	}

	/* 可选：给标题（一、二、三）添加样式 */
	.task-rule-content br+br {
		/* 避免连续换行导致的过大间距 */
		line-height: 1;
	}
</style>