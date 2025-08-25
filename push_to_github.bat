@echo off
setlocal enabledelayedexpansion

set "REPO_URL=https://github.com/zarei175/MojtabaTahrir1.git"

echo === Pushing project to %REPO_URL% ===

where git >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Git is not installed or not in PATH.
  exit /b 1
)

if not exist ".git" (
  echo Initializing git repository...
  git init -b main
) else (
  echo Git repository already exists.
  for /f "delims=" %%B in ('git rev-parse --abbrev-ref HEAD 2^>nul') do set "BRANCH=%%B"
  if not "!BRANCH!"=="main" (
    echo Switching/renaming current branch to main...
    git branch -M main
  )
)

echo Adding files...
git add -A

REM Create initial commit if none exists
git rev-parse --verify HEAD >nul 2>&1
if errorlevel 1 (
  echo Creating initial commit...
  git commit -m "Initial commit"
) else (
  echo Creating commit for current changes...
  git commit -m "chore: sync before pushing to GitHub" || echo No changes to commit.
)

REM Configure remote
git remote get-url origin >nul 2>&1
if errorlevel 1 (
  echo Adding remote origin...
  git remote add origin "%REPO_URL%"
) else (
  echo Updating remote origin URL...
  git remote set-url origin "%REPO_URL%"
)

echo Pushing to origin main...
git push -u origin main

if errorlevel 1 (
  echo [ERROR] Push failed. Ensure you have access to %REPO_URL% and use HTTPS with a Personal Access Token as password.
  exit /b 1
)

echo Done.
exit /b 0