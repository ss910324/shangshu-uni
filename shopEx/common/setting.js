/**
 * 获取 statusBarHeight
 * @return {number}
 */
export function getStatusBarHeight() {
	return uni.getWindowInfo().statusBarHeight;
}

/**
 * 获取标题栏高度
 * @return {number}
 */
export function getNavbarHeight() {
	if(uni.getMenuButtonBoundingClientRect) {
		const menuButtonInfo = uni.getMenuButtonBoundingClientRect();
		return menuButtonInfo.height + 10;
	} else {
		return 42;
	}
}