# Steamy34 build: joins src\*.js (in name order) into the one installable file
# Steamy34_v<version>.user.js, named after @version in src\00-header.js.
# Also refreshes local\Steamy34_latest.user.js (the local auto-update copy).
# The previous version moves to backups\ (the 10 newest are kept).
#   powershell -ExecutionPolicy Bypass -File build.ps1
#   ... -Snapshot "2.6: what changed"   -> also saves a snapshot in the history (Git)
# ASCII only (Windows PowerShell 5.1 misreads UTF-8 without BOM in scripts).
param([string]$Snapshot = '', [switch]$Force)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

# A check running on the release desk tests the current build - building now
# would change what gets uploaded afterwards. (The desk's own build sets the
# flag only after building. The desk rewrites the note every minute while a
# check runs - no sign of life for 5 minutes is a closed tab; a note without
# heartbeats, from an older desk page, counts for 90 minutes: full checks take 50+.)
$busyFile = Join-Path $root 'tests\desk-busy.json'
if (-not $Force -and (Test-Path $busyFile)) {
    $age = ((Get-Date) - (Get-Item $busyFile).LastWriteTime).TotalMinutes
    $limit = 90
    try { if ((Get-Content $busyFile -Raw | ConvertFrom-Json).beat) { $limit = 5 } } catch {}
    if ($age -lt $limit) {
        $started = $age
        try { $started = ((Get-Date) - [datetime](Get-Content $busyFile -Raw | ConvertFrom-Json).at).TotalMinutes } catch {}
        throw ('Nothing was built: the release desk is running a check right now (started ' + [int]$started + ' min ago). ' +
               'Wait until it is done - or build with -Force.')
    }
}
$enc = New-Object System.Text.UTF8Encoding($false)
# (3.28.3, Fable FC19) The order is fixed: name order with the hyphens left out,
# compared letter by letter (13b, 13c, 13-fit · 26b … 26o, 26-popup). The old
# Sort-Object followed Windows' language rules, which can differ between PCs.
$parts = @(Get-ChildItem (Join-Path $root 'src') -Filter '*.js')
if (-not $parts) { throw 'No parts in src\' }
$partKeys = [string[]]($parts | ForEach-Object { ($_.Name -replace '-', '').ToLowerInvariant() })
$partArr = [IO.FileInfo[]]$parts
[Array]::Sort($partKeys, $partArr, [StringComparer]::Ordinal)
$parts = $partArr
$sb = New-Object System.Text.StringBuilder
foreach ($p in $parts) { [void]$sb.Append([IO.File]::ReadAllText($p.FullName, $enc)) }
$text = $sb.ToString()

$m = [regex]::Match($text, '@version\s+(\S+)')
if (-not $m.Success) { throw 'No @version in the header' }
$version = $m.Groups[1].Value
if ($text.Contains([string][char]0x00E2 + [char]0x20AC)) { throw 'Broken special characters (encoding) - check the src files' }

# Tampermonkey knows the script by @name + @namespace. If either changes, an
# update installs as a NEW script with empty storage (viewed, downloaded,
# collections, settings... all gone). So they must never change.
$nm = [regex]::Match($text, '//\s*@name\s+(.+?)\s*\r?\n').Groups[1].Value
$ns = [regex]::Match($text, '//\s*@namespace\s+(\S+)').Groups[1].Value
# Sleazy Fork / Greasy Fork refuse a @description over 500 characters
$desc = [regex]::Match($text, '//\s*@description\s+(.+?)\s*\r?\n').Groups[1].Value
if ($desc.Length -gt 500) { throw "Nothing was built: @description is $($desc.Length) characters - Sleazy Fork allows at most 500. Shorten it in src\00-header.js." }
if ($nm -ne 'Steamy34' -or $ns -ne 'https://linktr.ee/steamycorner') {
    throw "Nothing was built: @name / @namespace changed ('$nm' / '$ns'). They must stay 'Steamy34' / 'https://linktr.ee/steamycorner', or every user loses their saved data on the next update."
}

# Syntax check with Node.js (if installed) BEFORE anything is replaced:
# a broken build never reaches the folder, the backups or the local copy
$node = (Get-Command node -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty Source)
if (-not $node -and (Test-Path 'C:\Program Files\nodejs\node.exe')) { $node = 'C:\Program Files\nodejs\node.exe' }
if ($node) {
    $tmp = Join-Path ([IO.Path]::GetTempPath()) 'steamy34-check.js'
    [IO.File]::WriteAllText($tmp, $text, $enc)
    $ErrorActionPreference = 'Continue'   # Node writes its message to stderr
    $err = (& $node --check $tmp 2>&1 | ForEach-Object { "$_" }) -join "`n"
    $ok = ($LASTEXITCODE -eq 0)
    $ErrorActionPreference = 'Stop'
    Remove-Item $tmp -ErrorAction SilentlyContinue
    if (-not $ok) {
        # Which part (and line in it) the error is in
        $where = ''
        $lm = [regex]::Match($err, [regex]::Escape($tmp) + ':(\d+)')
        if ($lm.Success) {
            $line = [int]$lm.Groups[1].Value; $start = 1
            foreach ($p in $parts) {
                $n = [IO.File]::ReadAllText($p.FullName, $enc).Split("`n").Count - 1
                if ($line -lt $start + $n) { $where = "In src\$($p.Name), line $($line - $start + 1):`n"; break }
                $start += $n
            }
        }
        $msg = ($err -split "`n" | Where-Object { $_ -notmatch '^\s+at |RemoteException' }) -join "`n"
        throw ("Syntax error - nothing was built.`n" + $where + $msg.Replace($tmp, 'built script'))
    }
    'Syntax check (Node.js): OK'
} else {
    'Syntax check skipped (Node.js not found)'
}

# A version number ships once (the user, 2026-12-21: "you have to make sure this never
# happens again" - the redone phone feed was built under 3.28 after 3.28 was uploaded,
# so the desk saw "3.28 uploaded" and nobody got it). If this @version is the one on
# GitHub already and the script differs from it, nothing is built.
$pubFile = Join-Path $root 'publish\Steamy34.user.js'
if (Test-Path $pubFile) {
    $pubText = [IO.File]::ReadAllText($pubFile, $enc)
    $pm = [regex]::Match($pubText, '@version\s+(\S+)')
    if ($pm.Success -and $pm.Groups[1].Value -eq $version -and ($pubText -replace "`r`n", "`n") -ne ($text -replace "`r`n", "`n")) {
        throw "Nothing was built: $version is already uploaded, and this script differs from the uploaded one. Give it a new number (@version in src\00-header.js, e.g. $version -> the next one) and its own changelog entry, then build again."
    }
}

$name = "Steamy34_v$version.user.js"
$out = Join-Path $root $name
# Older builds move to backups\ (one installable file stays in the folder,
# named after its version). backups\ keeps the 10 newest versions.
$backups = Join-Path $root 'backups'
$keep = 10
$older = Get-ChildItem $root -Filter 'Steamy34_v*.user.js' | Where-Object { $_.Name -ne $name }
if ($older) {
    New-Item -ItemType Directory -Force $backups | Out-Null
    foreach ($f in $older) { Move-Item $f.FullName (Join-Path $backups $f.Name) -Force }
    "Moved to backups: $(($older | ForEach-Object { $_.Name }) -join ', ')"
}
if (Test-Path $backups) {
    Get-ChildItem $backups -Filter 'Steamy34_v*.user.js' | Sort-Object LastWriteTime -Descending |
        Select-Object -Skip $keep | ForEach-Object { Remove-Item $_.FullName -Confirm:$false; "Removed old backup: $($_.Name)" }
}
[IO.File]::WriteAllText($out, $text, $enc)
$local = Join-Path $root 'local'
if (Test-Path $local) { [IO.File]::WriteAllText((Join-Path $local 'Steamy34_latest.user.js'), $text, $enc) }
"Built $name from $($parts.Count) parts ($([math]::Round($text.Length / 1KB)) KB)"

# Snapshot in the local history (only after a good build; nothing goes online)
if ($Snapshot) {
    $git = (Get-Command git -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty Source)
    if (-not $git -and (Test-Path 'C:\Program Files\Git\cmd\git.exe')) { $git = 'C:\Program Files\Git\cmd\git.exe' }
    if (-not $git) { 'Snapshot skipped (Git not found)' }
    else {
        $ErrorActionPreference = 'Continue'
        & $git -C $root add -A 2>&1 | Out-Null
        $changes = & $git -C $root status --porcelain
        if ($changes) {
            & $git -C $root commit -q -m $Snapshot 2>&1 | Out-Null
            "Snapshot saved: $Snapshot ($(& $git -C $root rev-parse --short HEAD))"
        } else { 'Snapshot: nothing changed since the last one' }
        $ErrorActionPreference = 'Stop'
    }
}
