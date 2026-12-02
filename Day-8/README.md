# Day-8: Linux Troubleshooting — FleetCare Maintenance Tracker

## Objective

Use a Linux environment to inspect processes, disk usage, network ports, file permissions, and logs. Diagnose and resolve a simulated service port-binding failure, with an additional permissions edge case.

## Environment

- Ubuntu 24.04 running inside Docker Desktop
- Python 3
- Linux utilities: `procps`, `iproute2`, and `util-linux`
- Workspace mounted into the container at `/workspace`

## 1. Five Linux Commands Used

| Command | Purpose |
|---|---|
| `ps aux` | Inspect running processes and identify the service process. |
| `df -h` | Check filesystem capacity and available disk space. |
| `ss -ltnp` | Inspect listening TCP ports and identify the processes using them. |
| `ls -la /workspace` | Inspect directory contents and file permissions. |
| `tail -n 20 /var/log/dpkg.log` | Inspect recent system package-management logs. |

Application logs were also inspected using:

```bash
tail -n 20 logs/fleetcare.log
```

## 2. FleetCare Service

A small Python HTTP service simulates a FleetCare vehicle maintenance tracker.

- Listens on port `8080`.
- Provides a health endpoint at `GET /health`.
- Returns vehicle and maintenance information.
- Records startup, health-check, and error events in `logs/fleetcare.log`.

Example response:

```json
{
  "service": "FleetCare",
  "status": "healthy",
  "vehicle": "RJ14-AB-1234",
  "maintenance": "service_due_soon"
}
```

## 3. Port-Binding Troubleshooting

### Problem

The first FleetCare instance successfully started on port `8080`. Starting a second instance produced:

```text
ERROR: Could not bind to port 8080:
[Errno 98] Address already in use
```

### Diagnosis

The following commands identified the process holding the port:

```bash
ss -ltnp 'sport = :8080'
ps -p 1931 -o pid,ppid,user,stat,cmd
```

The output showed that PID `1931` was already running `python3 fleetcare_service.py` and listening on port `8080`.

### Resolution

1. Confirmed the existing process and its command.
2. Gracefully stopped the existing instance using `Ctrl+C`.
3. Verified that port `8080` was free.
4. Restarted the FleetCare service.
5. Tested `http://127.0.0.1:8080/health` and received a successful response.

The restarted service was observed listening under PID `1947`.

## 4. Edge Case: Restricted Log Directory

A simulated service user named `nobody` attempted to write to a directory owned by root with permissions set to `700`.

The write failed with:

```text
Permission denied
```

### Resolution

```bash
chown nobody:nogroup /tmp/fleetcare-private-logs
```

The write was retried successfully as `nobody`.

The directory retained restrictive `700` permissions, avoiding the unsafe workaround of making it world-writable with `chmod 777`.

The test was performed under `/tmp` because Docker Desktop host-mounted workspace permissions can behave differently from a native Linux filesystem.

## 5. Key Learnings

- Use `ss` and `ps` together to identify which process owns a port.
- Verify a process before stopping it; never kill an arbitrary PID blindly.
- Check directory ownership and permissions when a service cannot write logs.
- Prefer granting the required ownership or access instead of weakening permissions globally.
- Inspect application logs alongside system logs when troubleshooting failures.

## Evidence

Screenshots are available in the `evidence/` directory:

- `image.png`
- `image1.png`

## Files

```text
Day-8/
├── evidence/
│   ├── image.png
│   └── image1.png
├── logs/
│   └── fleetcare.log
├── fleetcare_service.py
└── README.md
```

## Conclusion

The exercise demonstrated Linux process, disk, port, permission, and log inspection in a FleetCare maintenance-tracker scenario. A duplicate service instance was diagnosed and resolved, and a restricted log-directory permission issue was corrected without compromising directory security.