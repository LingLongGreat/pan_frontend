@echo off
echo 正在初始化 Git 仓库...
cd /d C:\Users\pang\Desktop\pan\pan_frontend
git init

echo 添加远程仓库...
git remote add origin https://gitee.com/shgeshg/pan_frontend.git

echo 添加所有文件...
git add .

echo 创建首次提交...
git commit -m "Initial commit: Pan frontend project"

echo 推送到 Gitee...
git push -u origin master

echo 完成！项目已成功提交到 Gitee 仓库。
pause