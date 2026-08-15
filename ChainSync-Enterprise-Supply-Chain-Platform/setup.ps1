# Setup Script for SupplyFlow Project

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "         SupplyFlow Setup & Build Utility         " -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan

# 1. Install Java JDK 21
Write-Host "`n[1/4] Checking and Installing JDK 21..." -ForegroundColor Yellow
winget install EclipseAdoptium.Temurin.21.JDK --accept-source-agreements --accept-package-agreements
if ($LASTEXITCODE -ne 0) {
    Write-Host "JDK 21 installation failed or was already installed. Continuing..." -ForegroundColor Gray
} else {
    Write-Host "JDK 21 installation complete!" -ForegroundColor Green
}

# 2. Install Docker Desktop
Write-Host "`n[2/4] Checking and Installing Docker Desktop..." -ForegroundColor Yellow
winget install Docker.DockerDesktop --accept-source-agreements --accept-package-agreements
if ($LASTEXITCODE -ne 0) {
    Write-Host "Docker Desktop installation failed or was already installed. Continuing..." -ForegroundColor Gray
} else {
    Write-Host "Docker Desktop installation complete! Please make sure Docker Desktop is running." -ForegroundColor Green
}

# 3. Download and Extract Apache Maven locally
Write-Host "`n[3/4] Downloading Apache Maven..." -ForegroundColor Yellow
$MavenDir = Join-Path $PSScriptRoot ".maven"
$MavenZip = Join-Path $MavenDir "maven.zip"
$MavenBinDir = Join-Path $MavenDir "apache-maven-3.9.6\bin"

if (-not (Test-Path $MavenBinDir)) {
    New-Item -ItemType Directory -Force -Path $MavenDir | Out-Null
    
    Write-Host "Downloading Maven zip..." -ForegroundColor Gray
    Invoke-WebRequest -Uri "https://archive.apache.org/dist/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.zip" -OutFile $MavenZip
    
    Write-Host "Extracting Maven..." -ForegroundColor Gray
    Expand-Archive -Path $MavenZip -DestinationPath $MavenDir -Force
    
    Remove-Item $MavenZip -Force
    Write-Host "Maven set up successfully at $MavenBinDir" -ForegroundColor Green
} else {
    Write-Host "Maven is already set up locally." -ForegroundColor Green
}

# Add local maven and Java 21 path to environment for this script session
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.12.8-hotspot"
$env:Path = "$MavenBinDir;$env:JAVA_HOME\bin;" + $env:Path

# 4. Build and Package Backend
Write-Host "`n[4/4] Compiling and Packaging Backend..." -ForegroundColor Yellow
cd backend
& mvn clean package -DskipTests
cd ..

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n==================================================" -ForegroundColor Green
    Write-Host "SUCCESS: Backend compiled successfully!" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host "`nNEXT STEPS:" -ForegroundColor Yellow
    Write-Host "1. Make sure Docker Desktop is open and running." -ForegroundColor White
    Write-Host "2. Run this command to start the containers:" -ForegroundColor White
    Write-Host "   docker compose up --build -d" -ForegroundColor Cyan
    Write-Host "3. Seed the databases by running:" -ForegroundColor White
    Write-Host "   docker exec -i postgres-db psql -U postgres -d supplyflow_db < seed_data.sql" -ForegroundColor Cyan
    Write-Host "   docker exec -i mongo-db mongosh supplyflow_db < seed_mongo.js" -ForegroundColor Cyan
    Write-Host "4. Open http://localhost in your browser (superadmin@supplyflow.com / admin123)." -ForegroundColor White
} else {
    Write-Host "`n==================================================" -ForegroundColor Red
    Write-Host "ERROR: Backend packaging failed." -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Red
}
