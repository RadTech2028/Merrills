"""Read-only context checks. No hooks or input capture."""

import ctypes
import subprocess
import sys

import psutil

if sys.platform == "win32":
    import winreg
    from ctypes import wintypes as w

    u = ctypes.windll.user32
    u.GetForegroundWindow.restype = w.HWND
    u.MonitorFromWindow.argtypes = [w.HWND, w.DWORD]
    u.MonitorFromWindow.restype = w.HANDLE
    u.GetMonitorInfoW.argtypes = [w.HANDLE, w.LPVOID]
    u.GetWindowRect.argtypes = [w.HWND, w.LPVOID]
    u.GetWindowThreadProcessId.argtypes = [w.HWND, w.LPVOID]

    class Monitor(ctypes.Structure):
        _fields_ = [
            ("size", w.DWORD),
            ("bounds", w.RECT),
            ("work", w.RECT),
            ("flags", w.DWORD),
        ]

    class Idle(ctypes.Structure):
        _fields_ = [("size", w.DWORD), ("time", w.DWORD)]


def context():
    if sys.platform != "win32":
        return "", False, 0, 0
    h = u.GetForegroundWindow()
    if not h:
        return "", False, 86400, 0
    idle = Idle(ctypes.sizeof(Idle))
    u.GetLastInputInfo(ctypes.byref(idle))
    seconds = ((ctypes.windll.kernel32.GetTickCount() - idle.time) & 0xFFFFFFFF) / 1000
    pid = w.DWORD()
    u.GetWindowThreadProcessId(h, ctypes.byref(pid))
    try:
        name = psutil.Process(pid.value).name().lower()
    except psutil.Error:
        name = ""
    r = w.RECT()
    info = Monitor(ctypes.sizeof(Monitor))
    b = info.bounds
    full = bool(
        u.GetWindowRect(h, ctypes.byref(r))
        and u.GetMonitorInfoW(u.MonitorFromWindow(h, 2), ctypes.byref(info))
        and r.left <= b.left
        and r.top <= b.top
        and r.right >= b.right
        and r.bottom >= b.bottom
        and name != "explorer.exe"
    )
    return name, full, seconds, pid.value


def startup(enabled):
    if sys.platform != "win32":
        return
    args = [sys.executable]
    if not getattr(sys, "frozen", False):
        args.append(str(__import__("pathlib").Path(sys.argv[0]).resolve()))
    with winreg.CreateKey(
        winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Run"
    ) as key:
        if enabled:
            winreg.SetValueEx(
                key,
                "RadReview",
                0,
                winreg.REG_SZ,
                subprocess.list2cmdline(args + ["--startup"]),
            )
        else:
            try:
                winreg.DeleteValue(key, "RadReview")
            except FileNotFoundError:
                pass
