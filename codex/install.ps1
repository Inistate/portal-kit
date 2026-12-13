# Install the Codex entry point and the shared runtime. Never touch portal projects.
param(
    [string]$SkillsRoot = (Join-Path $env:USERPROFILE '.agents\skills')
)
$ErrorActionPreference = 'Stop'
$kit = Join-Path (Split-Path -Parent $PSScriptRoot) 'kit'
$target = Join-Path $SkillsRoot 'inistate-portal'
$marker = Join-Path $target '.inistate-portal-kit'

# A same-named skill might belong to someone else. Only update our own files.
if (Test-Path -LiteralPath $target) {
    if (-not (Test-Path -LiteralPath $marker -PathType Leaf)) {
        throw "Unmanaged folder: $target. Move it aside before installing."
    }
}

# Only one SKILL.md should be discoverable. Keep the shared contract as a reference.
$files = @{
    'SKILL.md' = Join-Path $PSScriptRoot 'SKILL.md'
    'kit\REFERENCE.md' = Join-Path $kit 'SKILL.md'
}
foreach ($directory in 'dev', 'sdk', 'template', 'samples') {
    Get-ChildItem -LiteralPath (Join-Path $kit $directory) -Recurse -File | ForEach-Object {
        $relative = $_.FullName.Substring($kit.Length + 1)
        if ($relative -notmatch '(^|\\)(shots|node_modules|design)\\' -and $_.Name -ne 'SKILL.md') {
            $files["kit\$relative"] = $_.FullName
        }
    }
}

foreach ($name in $files.Keys) {
    $destination = Join-Path $target $name
    [System.IO.Directory]::CreateDirectory((Split-Path -Parent $destination)) | Out-Null
    Copy-Item -LiteralPath $files[$name] -Destination $destination -Force
}
Set-Content -LiteralPath $marker -Value 'Inistate Portal kit for Codex' -Encoding ASCII
Write-Output "Installed the Inistate Portal skill for Codex in $target"
