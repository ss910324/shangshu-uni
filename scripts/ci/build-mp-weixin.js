#!/usr/bin/env node
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function run(command, args, extraEnv = {}) {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      ...extraEnv
    }
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const root = path.resolve(__dirname, '..', '..');
const vueCliBinWin = path.join(root, 'node_modules', '.bin', 'vue-cli-service.cmd');
const vueCliBinUnix = path.join(root, 'node_modules', '.bin', 'vue-cli-service');
const hasVueCli = fs.existsSync(vueCliBinWin) || fs.existsSync(vueCliBinUnix);

if (!hasVueCli) {
  console.error('Cannot find vue-cli-service. Run `npm install` first, or ensure @vue/cli-service is installed.');
  process.exit(1);
}

// uni-app Vue CLI 构建：产物默认输出到 dist/build/mp-weixin
// 兼容性：有些依赖在 Node>=17 可能需要 openssl legacy；留给用户通过 NODE_OPTIONS 覆盖。
const env = {
  // CI/发布默认走生产构建（产物输出到 dist/build/mp-weixin）
  NODE_ENV: process.env.NODE_ENV || 'production',
  UNI_PLATFORM: 'mp-weixin',
  // 兼容 HBuilderX 目录结构（manifest.json/pages.json 在项目根目录而不是 src/）
  UNI_INPUT_DIR: root,
  // uni-cli 运行上下文（用于解析插件/缓存目录等）
  UNI_CLI_CONTEXT: root
};

run('npx', ['vue-cli-service', 'uni-build', '--platform', 'mp-weixin'], env);
