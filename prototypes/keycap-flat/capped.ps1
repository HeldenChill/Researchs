# Runs one node check under a hard CPU cap, given in percent of one logical processor.
# This PowerShell process joins a Windows job object, so node and the hidden Chrome it starts share the cap.
# The cap stays on that process: always run this with "powershell -File", never dot-source it in your own shell.
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File capped.ps1 -script life-check.mjs -log $env:TEMP\life.log
#
# 45 keeps every second under 70. At 55 the cards check reached 83 for some seconds (2026-12-25).
param([string]$script, [string]$log, [int]$percent = 45, [string]$dir = '', [string]$arg1 = '')
if (-not $script -or -not $log) { "usage: capped.ps1 -script <check.mjs> -log <file> [-percent 45] [-dir <folder>] [-arg1 <value>]"; exit 2 }
if (-not $dir) { $dir = $PSScriptRoot }
Add-Type @"
using System; using System.Runtime.InteropServices;
public static class Job {
  [StructLayout(LayoutKind.Sequential)] public struct Rate { public uint ControlFlags; public uint CpuRate; }
  [StructLayout(LayoutKind.Sequential)] public struct Acc { public long User, Kernel, PeriodUser, PeriodKernel; public uint Faults, Total, Active, Ended; }
  [DllImport("kernel32.dll")] public static extern IntPtr CreateJobObject(IntPtr a, string n);
  [DllImport("kernel32.dll")] public static extern bool SetInformationJobObject(IntPtr j, int cls, ref Rate info, int len);
  [DllImport("kernel32.dll")] public static extern bool AssignProcessToJobObject(IntPtr j, IntPtr p);
  [DllImport("kernel32.dll")] public static extern bool QueryInformationJobObject(IntPtr j, int cls, out Acc info, int len, IntPtr ret);
}
"@
$job = [Job]::CreateJobObject([IntPtr]::Zero, $null)
$rate = New-Object Job+Rate
$rate.ControlFlags = 5  # enable, hard cap
$rate.CpuRate = [uint32][Math]::Max(1, [Math]::Floor($percent * 100 / [Environment]::ProcessorCount))  # in 1/10000 of the whole PC
if (-not [Job]::SetInformationJobObject($job, 15, [ref]$rate, 8)) { "cap not set, not running"; exit 2 }
if (-not [Job]::AssignProcessToJobObject($job, (Get-Process -Id $PID).Handle)) { "cap not applied, not running"; exit 2 }
(Get-Process -Id $PID).PriorityClass = 'BelowNormal'
# Processor seconds used by everything in the job so far.
function Get-Used { $x = New-Object Job+Acc; [void][Job]::QueryInformationJobObject($job, 1, [ref]$x, 48, [IntPtr]::Zero); ($x.User + $x.Kernel) / 1e7 }
$a = @($script); if ($arg1) { $a += $arg1 }
# The output goes straight to the file: piped output has left a check hanging.
$p = Start-Process cmd -ArgumentList "/c node $($a -join ' ') > `"$log`" 2>&1" -WorkingDirectory $dir -PassThru -NoNewWindow
$h = $p.Handle; $w = [Diagnostics.Stopwatch]::StartNew(); $prev = Get-Used; $at = 0.0; $all = @()
while (-not $p.HasExited) { Start-Sleep -Milliseconds 1000; $c = Get-Used; $t = $w.Elapsed.TotalSeconds; $all += [int](100 * ($c - $prev) / ($t - $at)); $prev = $c; $at = $t }
$p.WaitForExit()
$s = @($all | Sort-Object)
"seconds {0}, median {1}%, highest {2}% of one logical processor, seconds at 70% or more: {3}" -f $all.Count, $s[[int][Math]::Floor($s.Count / 2)], $s[-1], @($all | Where-Object { $_ -ge 70 }).Count
"exit $($p.ExitCode), log: $log"
exit $p.ExitCode
