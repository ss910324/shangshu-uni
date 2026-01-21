<template>
    <view>
        <web-view :src="url"></web-view>
    </view>
</template>

<script>
var app = getApp();

export default {
    data() {
        return {
            url: ''
        };
    },

    onLoad: function (opt) {
        this.url = decodeURIComponent(opt.url);
		console.log(this.url,'that.url');	
    }
};
</script>
