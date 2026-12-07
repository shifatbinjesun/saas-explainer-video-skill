# Start a HyperFrames 4K render that survives the agent session. Prints the PID to watch.
# Usage: powershell -File render_detached.ps1 -Project F:\path\film -Out F:\path\final.mp4 [-Res 4k] [-Quality delivery]
param([string]$Project,[string]$Out,[string]$Res='4k',[string]$Quality='delivery',[string]$Ver='0.9.15')
$log = [IO.Path]::ChangeExtension($Out,'.log')
$cmd = "cmd /c `"cd /d $Project && npx hyperframes@$Ver render . -q $Quality --resolution $Res --workers 1 -o `"$Out`" > `"$log`" 2>&1`""
$p = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{CommandLine=$cmd}
"PID $($p.ProcessId)  log $log"
# Watch: while (Get-Process -Id <PID> -ErrorAction SilentlyContinue) { Start-Sleep 60 }
# Progress: (Select-String '"done":(\d+)' $log | Select -Last 1).Matches.Groups[1].Value
