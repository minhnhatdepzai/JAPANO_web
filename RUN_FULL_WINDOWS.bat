@echo off
chcp 65001
cd /d %~dp0
if not exist .env copy .env.example .env
if not exist .env.server copy .env.server.example .env.server
npm install --legacy-peer-deps --no-audit --no-fund
npm run dev:full
pause
