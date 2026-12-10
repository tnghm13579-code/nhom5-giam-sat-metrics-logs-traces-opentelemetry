@echo off
setlocal enabledelayedexpansion
set RUNS=3
set TARGET_URL=http://localhost:3000
if not exist "k6-results" mkdir k6-results
for /L %%%%i in (1,1,%%RUNS%%) do (
  set "OUT=k6-results\ket-qua-lan-%%%%i.csv"
  echo Dang chay k6 lan %%%%i -> !OUT!
  k6 run --out "csv=!OUT!" -e TARGET_URL=%%TARGET_URL%% load-test.js
)
