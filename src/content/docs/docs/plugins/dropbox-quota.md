---
title: Dropbox Quota
description:
  Replace the stock Dropbox widget with local quota status while preserving
  access to the native Dropbox menu.
shortDescription: Local Dropbox quota state and native controls in one widget.
category: Files
status: lab
version: 0.1.0
pluginOrder: 8
kinds:
  - service
  - bar widget
highlights:
  - Shows healthy, warning, critical, missing, and stale quota states
  - Keeps the native Dropbox menu available
  - Restores the stock widget and previous tray state when removed
---

- It shows local capacity reported by a separate quota watcher, not your Dropbox
  cloud quota, and never scans the Dropbox tree.
- Left-click for the details and a policy check; right-click for Dropbox's own
  menu.
- It never starts, stops, pauses, or resumes Dropbox.
