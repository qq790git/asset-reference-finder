const fs = require('fs');
const path = require('path');

// 创建目标目录
const targetDir = path.join(__dirname, 'dist', 'panels', 'default');
if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
}

// 复制HTML文件
const sourceHtml = path.join(__dirname, 'panels', 'default', 'index.html');
const targetHtml = path.join(targetDir, 'index.html');

fs.copyFileSync(sourceHtml, targetHtml);
console.log('HTML文件已复制到dist目录');