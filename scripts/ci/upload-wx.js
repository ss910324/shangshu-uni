#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const ci = require('miniprogram-ci');

const appid = process.env.WX_APPID;
const privateKey = process.env.WX_PRIVATE_KEY;
const projectPath = process.env.WX_PROJECT_PATH || 'dist/build/mp-weixin';
const version = process.env.WX_VERSION || process.env.GITHUB_SHA || '1.0.0';

if (!appid || !privateKey) {
  console.error('Missing WX_APPID or WX_PRIVATE_KEY environment variables.');
  process.exit(1);
}

const tmpKeyPath = path.join(__dirname, '_wx_tmp_key.pem');
fs.writeFileSync(tmpKeyPath, privateKey);

const project = new ci.Project({
  appid,
  type: 'miniProgram',
  projectPath,
  privateKeyPath: tmpKeyPath,
  ignores: ['node_modules/**/*']
});

const uploadOptions = {
  project,
  version,
  desc: process.env.WX_DESC || `Auto upload ${version}`,
  setting: { es6: true },
  onProgressUpdate: console.log
};

ci.upload(uploadOptions)
  .then(() => {
    try { fs.unlinkSync(tmpKeyPath); } catch (e) {}
    console.log('WeChat mini program upload complete.');
  })
  .catch(err => {
    try { fs.unlinkSync(tmpKeyPath); } catch (e) {}
    console.error('Upload failed:', err);
    process.exit(1);
  });
