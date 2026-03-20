# Quick Troubleshooting Guide - Windows PowerShell

## 🔍 Check Uploaded Files

```powershell
# Navigate to backend directory
cd "c:\React projects\freelencer_portal\backend"

# List all uploaded media files
Write-Host "📁 Checking uploaded files..." -ForegroundColor Cyan
Get-ChildItem "uploads\marketplace" -Recurse -ErrorAction SilentlyContinue | 
  ForEach-Object { Write-Host "  ✅ $_" }

# Count files by type
Write-Host "`n📊 Media file count:" -ForegroundColor Cyan
Get-ChildItem "uploads\marketplace\videos" -File -ErrorAction SilentlyContinue | 
  Measure-Object | Select-Object @{N="Videos"; E={$_.Count}}

Get-ChildItem "uploads\marketplace\thumbnails" -File -ErrorAction SilentlyContinue | 
  Measure-Object | Select-Object @{N="Thumbnails"; E={$_.Count}}

Get-ChildItem "uploads\marketplace\bundles" -File -ErrorAction SilentlyContinue | 
  Measure-Object | Select-Object @{N="Bundles"; E={$_.Count}}
```

## 🔗 Test URL Access

```powershell
# Test if backend can serve files
$backendUrl = "http://localhost:5000"

# First check if backend is running
Write-Host "🔍 Checking if backend is running..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod "$backendUrl/" -TimeoutSec 2
    Write-Host "✅ Backend is running: $($health.message)" -ForegroundColor Green
} catch {
    Write-Host "❌ Backend not running on port 5000. Start it with: npm start" -ForegroundColor Red
    exit
}

# Get list of files
$files = Get-ChildItem "uploads\marketplace" -Recurse -File -ErrorAction SilentlyContinue
if ($files.Count -eq 0) {
    Write-Host "`n❌ No files found in uploads/marketplace/" -ForegroundColor Red
    Write-Host "   Upload a project with media first!" -ForegroundColor Yellow
    exit
}

# Test each file
Write-Host "`n🧪 Testing file access..." -ForegroundColor Cyan
foreach ($file in $files | Select-Object -First 3) {
    $relativePath = $file.FullName -replace [regex]::Escape("$PWD\"), ""
    $relativePath = $relativePath -replace "\\", "/"
    $url = "$backendUrl/$relativePath"
    
    try {
        $response = Invoke-WebRequest $url -TimeoutSec 2 -Headers @{"Connection" = "close"}
        Write-Host "  ✅ $url (Status: $($response.StatusCode))" -ForegroundColor Green
    } catch {
        Write-Host "  ❌ $url (Error: $($_.Exception.Message))" -ForegroundColor Red
    }
}
```

## 📋 Check MongoDB Data

```powershell
# Note: Requires MongoDB client or Atlas connection

Write-Host "📊 Checking MongoDB for project media..." -ForegroundColor Cyan
Write-Host "`n⚠️  To view MongoDB data:" -ForegroundColor Yellow
Write-Host "  1. If using local MongoDB:"
Write-Host "     mongosh"
Write-Host "     use freeleancehub  # or your DB name"
Write-Host "     db.projects.find({ demoVideoUrl: { \$exists: true } }).pretty()"
Write-Host "`n  2. If using MongoDB Atlas:"
Write-Host "     Open MongoDB Atlas dashboard"
Write-Host "     Navigate to Collections → freeleancehub.projects"
Write-Host "     Look for projects with demoVideoUrl and thumbnailUrl fields"

Write-Host "`n  Expected documents:"
Write-Host '  {'
Write-Host '    "_id": ObjectId("..."),
'
Write-Host '    "title": "Project Name",'
Write-Host '    "demoVideoUrl": "/uploads/marketplace/videos/1773740813780-xxx.mp4",'
Write-Host '    "thumbnailUrl": "/uploads/marketplace/thumbnails/1773739004003-xxx.jpg",'
Write-Host '    ...'
Write-Host '  }'
```

## 🔧 Verify Configuration

```powershell
# Check backend .env
Write-Host "🔐 Checking backend configuration..." -ForegroundColor Cyan
$backendEnv = "c:\React projects\freelencer_portal\backend\.env"
if (Test-Path $backendEnv) {
    Write-Host "✅ .env file exists"
    $config = @{}
    Get-Content $backendEnv | Where-Object { $_ -match "=" } | ForEach-Object {
        $key, $value = $_ -split "=", 2
        $config[$key.Trim()] = $value.Trim()
    }
    Write-Host "  - PORT: $($config['PORT'] ?? 'Not set')"
    Write-Host "  - NODE_ENV: $($config['NODE_ENV'] ?? 'Not set')"
    Write-Host "  - MONGODB_URI: $(if ($config['MONGODB_URI']) { 'Set ✓' } else { 'Missing ✗' })"
} else {
    Write-Host "❌ .env file not found"
}

# Check frontend environment
Write-Host "`n📱 Checking frontend configuration..." -ForegroundColor Cyan
$frontendEnv = "c:\React projects\freelencer_portal\frontend\.env.local"
if (Test-Path $frontendEnv) {
    Write-Host "✅ .env.local file exists"
    $config = @{}
    Get-Content $frontendEnv | Where-Object { $_ -match "=" } | ForEach-Object {
        $key, $value = $_ -split "=", 2
        $config[$key.Trim()] = $value.Trim()
    }
    Write-Host "  - VITE_API_URL: $(if ($config['VITE_API_URL']) { $config['VITE_API_URL'] } else { 'Not set' })"
} else {
    Write-Host "⚠️  .env.local file not found (using defaults)"
}
```

## 🔄 Restart Services

```powershell
# Restart Backend
Write-Host "🔄 Restarting backend..." -ForegroundColor Yellow
Write-Host "   1. Stop current process: Ctrl+C in terminal"
Write-Host "   2. In backend directory, run: npm start"
Write-Host "   3. Wait for: '[Server] FreelanceHub API running on port 5000'"

# Restart Frontend (in separate terminal)
Write-Host "`n🔄 Restarting frontend..." -ForegroundColor Yellow
Write-Host "   1. Stop current process: Ctrl+C in terminal"
Write-Host "   2. In frontend directory, run: npm run dev"
Write-Host "   3. Wait for: 'Local: http://localhost:5173'"

# Hard refresh browser
Write-Host "`n🔄 Hard refresh browser..." -ForegroundColor Yellow
Write-Host "   Press: Ctrl+Shift+R (or Cmd+Shift+R on Mac)"
```

## 📊 Create Diagnostic Report

```powershell
# Generate a complete diagnostic report
$reportPath = "c:\React projects\freelencer_portal\DEBUG_REPORT.txt"
$report = @()

$report += "=== FREELANCER PORTAL - MEDIA SETUP DIAGNOSTIC REPORT ==="
$report += "Generated: $(Get-Date)"
$report += ""

# 1. Directory Structure
$report += "1. DIRECTORY STRUCTURE"
$report += "━━━━━━━━━━━━━━━━━━━━━━━━━"
$uploadDir = "c:\React projects\freelencer_portal\backend\uploads"
if (Test-Path $uploadDir) {
    $report += "✅ Backend uploads directory exists"
    $files = Get-ChildItem $uploadDir -Recurse -File
    $report += "   Total files: $($files.Count)"
    foreach ($file in $files) {
        $report += "   - $($file.FullName)"
    }
} else {
    $report += "❌ Backend uploads directory not found (will be created on first upload)"
}
$report += ""

# 2. Backend Status
$report += "2. BACKEND SERVER"
$report += "━━━━━━━━━━━━━━━━━━━━━━━━━"
try {
    $response = Invoke-RestMethod "http://localhost:5000/" -TimeoutSec 2
    $report += "✅ Backend is running"
    $report += "   Message: $($response.message)"
    $report += "   Version: $($response.version)"
    $report += "   Socket.io: $($response.socket)"
} catch {
    $report += "❌ Backend not responding. Is it running?"
    $report += "   Error: $($_.Exception.Message)"
}
$report += ""

# 3. Frontend Environment
$report += "3. FRONTEND CONFIGURATION"
$report += "━━━━━━━━━━━━━━━━━━━━━━━━━"
$frontendEnv = "c:\React projects\freelencer_portal\frontend\.env.local"
if (Test-Path $frontendEnv) {
    $report += "✅ Frontend .env.local exists"
    (Get-Content $frontendEnv) | Where-Object { $_ -match "VITE_API_URL" } | ForEach-Object {
        $report += "   $_"
    }
} else {
    $report += "⚠️  Frontend .env.local not found (using defaults)"
}
$report += ""

# 4. MongoDB Connection
$report += "4. DATABASE CONNECTION"
$report += "━━━━━━━━━━━━━━━━━━━━━━━━━"
$backendEnv = "c:\React projects\freelencer_portal\backend\.env"
if (Test-Path $backendEnv) {
    $mongoSet = $false
    (Get-Content $backendEnv) | Where-Object { $_ -match "^MONGODB_URI" } | ForEach-Object {
        $report += "✅ MONGODB_URI is configured"
        $mongoSet = $true
    }
    if (-not $mongoSet) {
        $report += "❌ MONGODB_URI not found in .env"
    }
} else {
    $report += "❌ Backend .env not found"
}
$report += ""

# 5. Recommendations
$report += "5. NEXT STEPS"
$report += "━━━━━━━━━━━━━━━━━━━━━━━━━"
$report += "1. Open browser DevTools (F12)"
$report += "2. Go to Console tab"
$report += "3. Refresh marketplace detail page"
$report += "4. Look for 📹 media logs"
$report += "5. Check for ✅/❌ loading status"
$report += ""

# Save report
$report | Out-File -FilePath $reportPath -Encoding UTF8
Write-Host "✅ Diagnostic report saved to: $reportPath" -ForegroundColor Green
Write-Host "`n📋 Report contents:" -ForegroundColor Cyan
$report | ForEach-Object { Write-Host $_ }
```

## 🔐 Check File Permissions

```powershell
# Check if uploads directory is writable
Write-Host "🔒 Checking file permissions..." -ForegroundColor Cyan

$uploadDir = "c:\React projects\freelencer_portal\backend\uploads"
if (Test-Path $uploadDir) {
    $acl = Get-Acl $uploadDir
    $access = $acl.Access | Where-Object { $_.IdentityReference -match $env:USERNAME }
    if ($access | Where-Object { $_.FileSystemRights -match "Write|FullControl" }) {
        Write-Host "✅ Directory is writable (good)" -ForegroundColor Green
    } else {
        Write-Host "❌ Directory is read-only (needs fix)" -ForegroundColor Red
    }
} else {
    Write-Host "⚠️  Directory doesn't exist yet (will be created automatically)" -ForegroundColor Yellow
}
```

## 🎯 Quick Test Script

```powershell
# Run this to verify everything at once
function Test-MediaSetup {
    Write-Host "🧪 RUNNING MEDIA SETUP TESTS..." -ForegroundColor Cyan
    Write-Host ""
    
    # Test 1: Backend running
    Write-Host "Test 1: Backend Server..." -NoNewline
    try {
        $null = Invoke-RestMethod "http://localhost:5000/" -TimeoutSec 2
        Write-Host " ✅" -ForegroundColor Green
    } catch {
        Write-Host " ❌" -ForegroundColor Red
        Write-Host "      → Start backend: npm start"
        return
    }
    
    # Test 2: Files exist
    Write-Host "Test 2: Uploaded Media Files..." -NoNewline
    $files = Get-ChildItem "c:\React projects\freelencer_portal\backend\uploads" -Recurse -File -ErrorAction SilentlyContinue
    if ($files.Count -gt 0) {
        Write-Host " ✅ ($($files.Count) files)" -ForegroundColor Green
    } else {
        Write-Host " ⚠️ (no files yet)" -ForegroundColor Yellow
        Write-Host "      → Upload a project with media to create files"
    }
    
    # Test 3: .env files
    Write-Host "Test 3: Configuration Files..." -NoNewline
    $backendEnv = Test-Path "c:\React projects\freelencer_portal\backend\.env"
    $frontendEnv = Test-Path "c:\React projects\freelencer_portal\frontend\.env.local"
    if ($backendEnv -and $frontendEnv) {
        Write-Host " ✅" -ForegroundColor Green
    } elseif ($backendEnv) {
        Write-Host " ⚠️ (frontend .env.local missing)" -ForegroundColor Yellow
    } else {
        Write-Host " ❌" -ForegroundColor Red
    }
    
    # Test 4: MongoDB
    Write-Host "Test 4: Database Connection..." -NoNewline
    Write-Host " ⓘ (check logs)" -ForegroundColor Blue
    Write-Host "      → Check backend logs for MongoDB connection status"
    
    Write-Host ""
    Write-Host "✅ All tests complete. Check console logs for media loading status." -ForegroundColor Green
}

# Run the test
Test-MediaSetup
```

## 📞 Support Resources

| Issue | Resource |
|-------|----------|
| Backend won't start | Check PORT is not in use: `netstat -ano \| findstr :5000` |
| Files not uploading | Check backend logs for `_persistDataUrl` errors |
| Videos not playing | Open DevTools (F12) and check Network tab for 404s |
| MongoDB connection error | Verify MONGODB_URI in backend/.env and MongoDB is running |
| CORS errors | Check CLIENT_URL in backend/.env includes frontend URL |

---

**Save this script and run when needed:**
```powershell
# Save as: test-media.ps1
# Run with: .\test-media.ps1
```

