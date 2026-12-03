$ErrorActionPreference = 'Stop'
$riveCommand = Get-Command rive -ErrorAction SilentlyContinue
if ($riveCommand) {
    & $riveCommand.Source $PSScriptRoot --artboard=MotionPreview --fit=contain
} else {
    $riveLocal = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../../../.build/rive-tools/rive.exe'))
    if (-not (Test-Path -LiteralPath $riveLocal)) {
        throw 'Install the Rive CLI from https://rive.app/cli before opening this project.'
    }
    & $riveLocal $PSScriptRoot --artboard=MotionPreview --fit=contain
}
