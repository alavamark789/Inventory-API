@echo off
echo Starting Inventory System...
cd /d "C:\xampp1\htdocs\inventory-api\inventory-api"
echo Starting Backend Server on port 5000...
start "Backend Server" cmd /k "npm start"
timeout /t 3
cd /d "C:\xampp1\htdocs\inventory-api\inventory-frontend"
echo Starting Frontend Server on port 3000...
start "Frontend Server" cmd /k "npm start"
echo Both servers started!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
pause
