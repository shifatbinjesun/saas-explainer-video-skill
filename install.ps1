# Installs (or updates) the saas-explainer-video skill for Claude Code on Windows.
# Usage: irm https://raw.githubusercontent.com/shifatbinjesun/saas-explainer-video-skill/main/install.ps1 | iex
$ErrorActionPreference = 'Stop'

$Repo = 'https://github.com/shifatbinjesun/saas-explainer-video-skill.git'
$Name = 'saas-explainer-video'
$Root = if ($env:CLAUDE_SKILLS_DIR) { $env:CLAUDE_SKILLS_DIR } else { Join-Path $HOME '.claude\skills' }
$Dest = Join-Path $Root $Name

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Error 'git is required: https://git-scm.com/downloads'
}
New-Item -ItemType Directory -Force -Path $Root | Out-Null

if (Test-Path (Join-Path $Dest '.git')) {
    Write-Host "Updating $Name in $Dest"
    git -C $Dest pull --ff-only --quiet
} else {
    if (Test-Path $Dest) {
        $Bak = "$Dest.bak-$(Get-Date -Format yyyyMMddHHmmss)"
        Write-Host "Existing copy moved to $Bak"
        Move-Item $Dest $Bak
    }
    Write-Host "Installing $Name to $Dest"
    git clone --depth 1 --quiet $Repo $Dest
}

Write-Host ''
Write-Host 'Done. Restart Claude Code, then ask: "Make a 3D SaaS explainer video for <your product>".'
Write-Host "Optional Python tools: py -m pip install -r `"$Dest\scripts\requirements.txt`""
