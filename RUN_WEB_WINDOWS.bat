@echo off
chcp 65001
cd /d %~dp0
if not exist .env copy .env.example .env
npm install --legacy-peer-deps --no-audit --no-fund
npm run dev:web
pause
