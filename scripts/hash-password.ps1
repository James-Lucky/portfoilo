$ErrorActionPreference = "Stop"
$password = Read-Host "New admin password" -AsSecureString
$confirm = Read-Host "Repeat password" -AsSecureString
try {
  $first = [System.Net.NetworkCredential]::new("", $password).Password
  $second = [System.Net.NetworkCredential]::new("", $confirm).Password
  if ($first -cne $second) { throw "Passwords differ." }
  if ($first.Length -lt 16 -or [Text.Encoding]::UTF8.GetByteCount($first) -gt 72) {
    throw "Use at least 16 characters and at most 72 UTF-8 bytes."
  }
  $encoded = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($first))
  Push-Location $PSScriptRoot
  try {
    $encoded | node -e "const data=require('fs').readFileSync(0,'utf8').trim();console.log(require('bcryptjs').hashSync(Buffer.from(data,'base64').toString('utf8'),12))"
    if ($LASTEXITCODE) { throw "Hash generation failed." }
  } finally { Pop-Location }
} finally {
  $password.Dispose()
  $confirm.Dispose()
  $first = $second = $encoded = $null
}
