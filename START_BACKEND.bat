@echo off
echo ========================================
echo Starting CDM Accelerator Backend
echo ========================================
echo.
echo Java Version:
java -version
echo.
echo Starting Spring Boot on port 8080...
echo.
cd backend
call mvn spring-boot:run

