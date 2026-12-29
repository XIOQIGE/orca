$ErrorActionPreference='Continue'
git fetch -q --depth 1 origin main; git worktree add -q .base FETCH_HEAD
git fetch -q --depth 1 origin tag v1.4.241 --no-tags; git worktree add -q .old v1.4.241
foreach($d in '.base','.old'){ New-Item -ItemType Directory -Force "$d\.rig" | Out-Null; Copy-Item .rig\*.ts "$d\.rig\" }
function B($tree,$n){ bun build "$tree\.rig\$n.ts" --target=node --format=cjs --external electron --outfile "$env:RUNNER_TEMP\b\$($tree.Trim('.','\'))-$n.cjs" | Out-Null; if($LASTEXITCODE){ "OUT build failed $tree $n" } }
B . helper; B . skills; B . locked; B .base helper; B .base skills; B .old account-old
$b="$env:RUNNER_TEMP\b"; Get-ChildItem $b | % Name
$el=node -p "require('electron')"
$old="$env:RUNNER_TEMP\e43"; npm i --silent --prefix $old electron@43.8.1 | Out-Null; node "$old\node_modules\electron\install.js"; $el43="$old\node_modules\electron\dist\electron.exe"
function AsNode($e,$tree,$f){ $env:TREE=$tree; $env:ELECTRON_RUN_AS_NODE='1'; & $e "$b\$f.cjs" | Out-Host; Remove-Item Env:ELECTRON_RUN_AS_NODE }
function Main($e,$tree,$f){ $env:TREE=$tree; $p=Start-Process $e -ArgumentList "`"$b\$f.cjs`"" -PassThru -RedirectStandardOutput "$b\o.txt" -RedirectStandardError "$b\e.txt"; if(-not $p.WaitForExit(60000)){ $p.Kill(); 'OUT timeout' }; Get-Content "$b\o.txt" | Out-Host }
$new='-helper'; Get-ChildItem $b -Filter '-*.cjs' | Rename-Item -NewName { 'new' + $_.Name }
$env:TREE='new'; node "$b\new-helper.cjs"; bun "$b\new-helper.cjs"
AsNode $el before base-helper; AsNode $el after new-helper; Main $el before base-helper; Main $el after new-helper
AsNode $el before base-skills; AsNode $el after new-skills
AsNode $el43 'v1.4.241' old-account-old; Main $el43 'v1.4.241' old-account-old
$env:LOCKED="$env:RUNNER_TEMP\locked"; New-Item -ItemType Directory -Force "$env:LOCKED\person","$env:LOCKED\data" | Out-Null
Set-Content "$env:LOCKED\person\keep.txt" x; Set-Content "$env:LOCKED\data\own.txt" x; cmd /c mklink /J "$env:LOCKED\data\z" "$env:LOCKED\person" | Out-Null
Add-Type -Namespace W -Name F -MemberDefinition '[DllImport("kernel32.dll",CharSet=CharSet.Unicode)] public static extern IntPtr CreateFileW(string n,uint a,uint s,IntPtr p,uint c,uint f,IntPtr h);'
$h=[W.F]::CreateFileW("$env:LOCKED\data\z",[uint32]2147483648,1,[IntPtr]::Zero,3,0x02200000,[IntPtr]::Zero); "OUT hold=$h"
AsNode $el after new-locked
exit 0
