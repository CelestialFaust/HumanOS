$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot)
New-Item -ItemType Directory -Force dist | Out-Null
$html = Get-Content -Raw -Encoding UTF8 docs/index.html
$icon = [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $PWD 'docs/heart.png')))
$html = $html.Replace('href="heart.png"', ('href="data:image/png;base64,' + $icon + '"'))
$css = Get-Content -Raw -Encoding UTF8 docs/style.css
$html = $html.Replace('<link rel="stylesheet" href="style.css">', "<style>$css</style>")
foreach ($script in 'story','engine','art','sprites','sound','app') {
    $source = Get-Content -Encoding UTF8 -Raw "docs/$script.js"
    $html = $html.Replace(('<script src="{0}.js"></script>' -f $script), "<script>$source</script>")
}
if ($html.Contains('<script src=') -or $html.Contains('rel="stylesheet"')) { throw 'Asset still external' }
[IO.File]::WriteAllText((Join-Path $PWD 'dist/HumanOS.html'),$html,[Text.UTF8Encoding]::new($false))
$csc = "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& $csc /nologo /target:winexe /optimize+ /platform:x64 /codepage:65001 /r:System.Windows.Forms.dll /win32icon:tools\heart.ico /resource:dist\HumanOS.html,HumanOS.html /out:dist\HumanOS.exe tools\Launcher.cs
if ($LASTEXITCODE) { throw 'Windows build failed' }
$manifest = foreach ($name in 'HumanOS.exe','HumanOS.html') {
    $hash = (Get-FileHash "dist/$name" -Algorithm SHA256).Hash.ToLowerInvariant()
    "$hash  $name"
}
$manifest | Set-Content dist/SHA256SUMS.txt -Encoding ASCII
$manifest
