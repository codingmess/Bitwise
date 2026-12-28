# Opens Logisim and, in split mode, places it beside the browser window that asked for it.
param(
  [Parameter(Mandatory=$true)][string]$Exe,
  [string]$Arguments = '',
  [ValidateSet('split','window')][string]$Mode = 'split',
  [ValidateSet('left','right')][string]$Side = 'right',
  [ValidateRange(30,70)][int]$Share = 50
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -TypeDefinition @'
using System;
using System.Text;
using System.Collections.Generic;
using System.Runtime.InteropServices;
public static class Win {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc cb, IntPtr l);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int cmd);
  [DllImport("user32.dll")] public static extern bool MoveWindow(IntPtr h, int x, int y, int w, int height, bool repaint);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr h, int attr, out RECT r, int size);
  public static List<IntPtr> Titled(string word) {
    var found = new List<IntPtr>();
    EnumWindows((h, l) => {
      if (IsWindowVisible(h)) {
        var s = new StringBuilder(512);
        GetWindowText(h, s, 512);
        var t = s.ToString();
        if (t.IndexOf(word, StringComparison.OrdinalIgnoreCase) >= 0 && t.IndexOf("BITWISE", StringComparison.OrdinalIgnoreCase) < 0) found.Add(h);
      }
      return true;
    }, IntPtr.Zero);
    return found;
  }
}
'@

# Windows 10/11 windows have invisible resize borders; widen the target to hide the gaps.
function Set-Place([IntPtr]$h, [int]$x, [int]$y, [int]$w, [int]$height) {
  [void][Win]::ShowWindow($h, 9)
  [void][Win]::MoveWindow($h, $x, $y, $w, $height, $true)
  $outer = New-Object Win+RECT
  $seen = New-Object Win+RECT
  [void][Win]::GetWindowRect($h, [ref]$outer)
  if ([Win]::DwmGetWindowAttribute($h, 9, [ref]$seen, 16) -eq 0) {
    $l = $seen.Left - $outer.Left
    $r = $outer.Right - $seen.Right
    $b = $outer.Bottom - $seen.Bottom
    if ($l -ge 0 -and $l -lt 24 -and $r -ge 0 -and $r -lt 24 -and $b -ge 0 -and $b -lt 24) {
      [void][Win]::MoveWindow($h, $x - $l, $y, $w + $l + $r, $height + $b, $true)
    }
  }
}

[void][Win]::SetProcessDPIAware()
$browser = [Win]::GetForegroundWindow()
$before = @([Win]::Titled('Logisim'))

$start = @{ FilePath = $Exe }
if ($Arguments) { $start.ArgumentList = $Arguments }
Start-Process @start

if ($Mode -ne 'split') { Write-Output 'opened'; exit 0 }

$sim = [IntPtr]::Zero
for ($i = 0; $i -lt 100 -and $sim -eq [IntPtr]::Zero; $i++) {
  Start-Sleep -Milliseconds 250
  foreach ($h in [Win]::Titled('Logisim')) { if ($before -notcontains $h -and $h -ne $browser) { $sim = $h; break } }
}
if ($sim -eq [IntPtr]::Zero) { Write-Output 'nowindow'; exit 0 }
Start-Sleep -Milliseconds 700

$area = [System.Windows.Forms.Screen]::FromHandle($browser).WorkingArea
$simWidth = [int]($area.Width * $Share / 100)
$siteWidth = $area.Width - $simWidth
if ($Side -eq 'left') { $simX = $area.X; $siteX = $area.X + $simWidth }
else { $siteX = $area.X; $simX = $area.X + $siteWidth }
Set-Place $browser $siteX $area.Y $siteWidth $area.Height
Set-Place $sim $simX $area.Y $simWidth $area.Height
[void][Win]::SetForegroundWindow($sim)
Write-Output 'split'
