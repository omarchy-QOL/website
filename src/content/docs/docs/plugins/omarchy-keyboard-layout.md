---
title: Keyboard Layout Pulse
description:
  See and select the current physical keyboard layout while keeping per-window
  layout behavior visible and close at hand.
shortDescription: A minimal XKB picker with a pulsing layout indicator.
category: Compositor
status: published
version: 0.2.9
pluginOrder: 3
kinds:
  - bar widget
sourceUrl: https://github.com/omarchy-QOL/omarchy-keyboard-layout
installCommand:
  omarchy plugin add https://github.com/omarchy-QOL/omarchy-keyboard-layout
  --enable
intro: >-
  Type in more than one language? A quick pulse in the bar tells you which
  layout you just switched to, before the first wrong word appears.
highlights:
  - Displays the active physical keyboard layout
  - Switches XKB layouts directly from the bar
  - Remembers each window's layout, and new windows can start on one you choose
  - Pulses in a preset or custom color, or switches quietly with animation off
  - Adds custom labels, a keycap style, and an on-screen keyboard viewer
screenshots:
  - src: /media/keyboard-layout/preview-v0.2.8.webp
    alt: Keyboard layout menu and settings
    caption: Layout menu and settings
    width: 2597
    height: 731
videos:
  - src: /media/keyboard-layout/demo-v0.2.0.mp4
    poster: /media/keyboard-layout/demo-v0.2.0.webp
    title: Keyboard layout switching
    description:
      Change layouts, choose a pulse color, and open input.lua to add languages
      or change the switching shortcut.
    duration: PT1M22S
    uploadDate: "2026-08-14"
    width: 1920
    height: 1200
---

- It takes the place of Omarchy's keyboard widget and puts the original back if
  you disable or remove it.
- Scroll over the label to cycle through your layouts.
- **View** opens an on-screen keyboard that types into the window you are in
  without taking focus. Hold a letter for its accents; dead keys, sticky
  modifiers, and ANSI, ISO, ABNT, or JIS shapes are covered too.
- **Emoji** in the same menu opens Omarchy's emoji picker.
- Settings shows Omarchy's layout shortcut, `Super + I` by default, and opens
  `input.lua` when you want to change it. The plugin never rewrites that file.
- Its native helper ships for x86-64. Elsewhere the viewer and per-window
  layouts need a native build, while picking a layout still works.
