---
name: Precision Collaborative Workspace
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#434655'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#737686'
  outline-variant: '#c3c6d7'
  surface-tint: '#0053db'
  primary: '#004ac6'
  on-primary: '#ffffff'
  primary-container: '#2563eb'
  on-primary-container: '#eeefff'
  inverse-primary: '#b4c5ff'
  secondary: '#006b5f'
  on-secondary: '#ffffff'
  secondary-container: '#6df5e1'
  on-secondary-container: '#006f64'
  tertiary: '#864300'
  on-tertiary: '#ffffff'
  tertiary-container: '#aa5700'
  on-tertiary-container: '#ffede3'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#71f8e4'
  secondary-fixed-dim: '#4fdbc8'
  on-secondary-fixed: '#00201c'
  on-secondary-fixed-variant: '#005048'
  tertiary-fixed: '#ffdcc5'
  tertiary-fixed-dim: '#ffb783'
  on-tertiary-fixed: '#301400'
  on-tertiary-fixed-variant: '#713700'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
    letterSpacing: 0em
  body-md:
    fontFamily: Be Vietnam Pro
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0em
  body-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0.01em
  code-md:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0em
  code-sm:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.02em
  label-md:
    fontFamily: Be Vietnam Pro
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.03em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1.25rem
  space-xl: 2rem
---

## Brand & Style

This design system powers a high-velocity collaborative operations hub engineered specifically for AI dataset annotation and QA/QC verification teams. The core visual philosophy is **Data-Dense Modernism**: a balance between compact, high-throughput utility and airy, ergonomic visual comfort.

### Target Audience & Psychology
- **Users**: Machine Learning annotators, QC review leads, computer vision engineers, and project operations leads running 8-hour focus shifts.
- **Emotional Response**: Precision, clarity, structural order, zero visual fatigue, and immediate feedback loops. The interface avoids sensory overload while surfacing critical labeling discrepancies, frame timestamps, and task statuses with effortless scanability.

### Visual Style
- **Aesthetic**: Technical Minimalist SaaS mixed with refined modern micro-surfaces.
- **Key Characteristics**: Crisp hair-thin boundary definitions, deliberate soft-tint status pills, muted structural dividers, and calm atmospheric elevation. It avoids dark claustrophobia in favor of a bright, high-contrast, yet soft-on-the-eyes daylight working environment.

## Colors

The palette uses a crisp, high-legibility foundation engineered for rapid status identification across bounding boxes, segmentation masks, and review queues.

### Canvas & Surface Architecture
- **App Canvas (`#F6F8FC`)**: Pale ice-blue wash, distinct from pure white cards to eliminate flat glare during extended shifts.
- **Surfaces & Cards (`#FFFFFF`)**: Pure white elevated modules for task feeds, metadata inspectors, and verification dialogs.
- **Dividers & Structural Borders (`#E2E8F0`)**: 1px crisp lines that cleanly separate toolbars, multi-panel inspectors, and time series panes without optical friction.

### Primary, Functional & Feedback Hues
- **Primary Action (`#2563EB`)**: Technical Royal Blue driving active review states, primary CTAs, active timeline scrubbers, and focused bounding box anchors.
- **Secondary / Verification Pass (`#14B8A6`)**: Vivid Mint Teal representing approved QA passes, verified objects, and confident throughput.
- **Accent / Review Attention (`#FB923C`)**: Soft Amber/Peach for pending re-checks, flagged frames, edge-case disputes, and warning banners.
- **Critical / Reject (`#EF4444`)**: Crisp Red strictly reserved for validation errors, rejected frames, and fatal model drift flags.

### Text & Semantic Neutrals
- **Primary Text (`#172B4D`)**: Deep slate obsidian ensuring WCAG AAA legibility against white and pastel backdrops.
- **Secondary Text (`#64748B`)**: Cool steel grey for auxiliary metrics, inactive timestamps, and secondary field headers.
- **Subtle / Ghost Text (`#94A3B8`)**: Placeholder labels, collapsed breadcrumbs, and disabled timeline units.

### Soft Pastel Status Tiers (Pills & Chips)
- **Approved / Pass**: Surface `#CCFBF1` with foreground `#0F766E`.
- **Requires Attention / Flagged**: Surface `#FFEDD5` with foreground `#C2410C`.
- **In Progress / Active Queue**: Surface `#DBEAFE` with foreground `#1D4ED8`.
- **Rejected / Blocked**: Surface `#FEE2E2` with foreground `#B91C1C`.

## Typography

The typographic hierarchy is optimized for dense multi-inspector layouts and rapid tabular scanning across thousands of video frames.

### Font Roles
- **Primary & UI Text (`Be Vietnam Pro`)**: A contemporary humanist geometric sans-serif that maintains superior legibility at small sizes (11px–13px) and delivers clean, balanced Vietnamese and Latin glyph renderings.
- **Technical & Metric Telemetry (`JetBrains Mono`)**: Strict tabular monospaced figures for Track IDs (`TRK-0941`), Frame indices (`F_004289`), coordinates (`x: 1044, y: 520`), error codes, and audit micro-timestamps. Tabular spacing prevents layout jitter when scrubbing playback controls.

### Implementation Guidelines
- Frame scrubbers, timeline counters, and QA discrepancy counts must enforce tabular numbers (`font-variant-numeric: tabular-nums`).
- All metadata headers (e.g., "BOUNDING BOX", "QA VERDICT") must utilize `label-sm` with subtle uppercase tracking to improve visual anchoring in dense inspectors.

## Layout & Spacing

The system adopts a high-density, multi-pane fluid workspace architecture engineered for high-resolution monitors while scaling down gracefully to laptop screens.

### Spatial Model & Breakpoints
- **Layout Model**: Three-pane flex-dock structure.
  - Left Dock: Project navigation and batch directory (collapsible: 64px to 240px).
  - Main Stage: Frame canvas, viewport controls, and timeline scrubber (fluid flex-grow).
  - Right Dock: Object hierarchy, QA issue tracker, and attribute inspector (fixed 320px–380px).
- **Breakpoints**:
  - `Desktop Wide` (≥ 1440px): Full 3-pane multi-inspector layout with expanded scrubbers.
  - `Desktop Standard` (1024px – 1439px): Right inspector panels tabbed; side navigation auto-collapses to icon-only rail.
  - `Mobile / Review Companion` (< 1024px): Stacked vertical layout; workspace pivots to QA comment review mode with full-screen popover inspection.

### Component Spacing Rhythm
- **Internal Dense Elements (`space-xs` = 4px, `space-sm` = 8px)**: Used for tool palettes, tag lists, chip margins, and nested tree view tiers.
- **Card & Inspector Padding (`space-md` = 12px, `space-lg` = 20px)**: Default internal breathing room for review panels, modal sheets, and frame discrepancy queues.

## Elevation & Depth

Visual hierarchy relies on crisp surface layering and subtle diffused shadows, eliminating heavy drop shadows that muddy micro-interactions.

### Surface Tiers
- **Tier 0 (Base Canvas)**: `#F6F8FC` — Background matrix across all workspaces.
- **Tier 1 (Panels & Toolbars)**: `#FFFFFF` with a 1px border (`#E2E8F0`). Flat elevation with zero drop shadow to preserve contrast against the canvas.
- **Tier 2 (Cards, Interactive Drawers & Overlays)**: `#FFFFFF` with 1px border (`#E2E8F0`) and an ambient micro-shadow: `0 2px 8px -2px rgba(23, 43, 77, 0.04), 0 4px 16px -4px rgba(23, 43, 77, 0.06)`.
- **Tier 3 (Floating HUD, Tooltips & Modals)**: `#FFFFFF` floating layer with `0 8px 30px -4px rgba(23, 43, 77, 0.08), 0 4px 12px -2px rgba(23, 43, 77, 0.04)`.

### Precision Focus & Overlay Depth
- Active tools, highlighted label regions, and focused frame markers use a dual ring: 1px inner solid white offset and 2px outer `#2563EB` glow ring.

## Shapes

The interface balances sharp technical precision with ergonomic friendliness:
- **Large Containers (Cards, Workspaces, Modal Dialogs)**: Standardize on `12px` to `16px` border radii (`rounded-lg` / `rounded-xl`).
- **Interactive Controls (Inputs, Buttons, Dropdowns, Segmented Tabs)**: Standardize on `8px` to `10px` (`rounded` to `rounded-md`).
- **Status Pills, Badges & Micro Chips**: Full pill curves (`9999px`) to create clear shape differentiation between interactive rectangular buttons and informational status tags.

## Components

### Buttons
- **Primary CTA**: `#2563EB` background, white text, 8px corner radius, height 36px (or 32px in compact inspectors). Hover: `#1D4ED8`. Active: `#1E40AF`.
- **Secondary / Action**: Transparent background with 1px border `#E2E8F0`, `#172B4D` text. Hover: `#F1F5F9`.
- **QC Pass Action**: Solid `#14B8A6` or pastel variant with `#0F766E` text and `#CCFBF1` background.
- **Reject / Discrepancy Action**: Pastel `#FEE2E2` background, `#B91C1C` text. Hover: `#FCA5A5`.

### Status Badges & Pills
- **Geometry**: Compact height (22px), rounded full pill, padding `2px 10px`, font `label-sm`.
- **Variants**:
  - *QC Verified*: `#CCFBF1` background, `#0F766E` text, optional 6px `#14B8A6` circular status pip.
  - *Needs Revision*: `#FFEDD5` background, `#C2410C` text, warning pip.
  - *Annotating*: `#DBEAFE` background, `#1D4ED8` text.
  - *Blocked*: `#FEE2E2` background, `#B91C1C` text.

### Form Inputs & Selectors
- **Height**: 36px (standard), 30px (compact attribute row).
- **Base State**: Background `#FFFFFF`, border 1px `#E2E8F0`, corner radius 8px, text `#172B4D`.
- **Focus State**: Border `#2563EB`, outer ring 3px `rgba(37, 99, 235, 0.15)`, zero outline.

### Checkboxes & Radios
- Size 16x16px, corner radius 4px (checkboxes) or full circle (radios).
- Checked: `#2563EB` background with pure white icon glyph.

### Cards & Inspector Modules
- Background `#FFFFFF`, 1px solid `#E2E8F0` border, 12px or 14px radius.
- Headers feature a bottom 1px divider, carrying uppercase `label-sm` titles with auxiliary count badges.

### Specialized Annotation Components
- **Timeline Frame Scrubber**: Track `#E2E8F0` (height 6px), active selection `#2563EB`, flagged frame marks `#FB923C` (2px vertical ticks), rejected markers `#EF4444`.
- **Telemetry Micro-Chip**: Background `#F8FAFC`, border `#E2E8F0`, monospaced `code-sm` font for instantaneous coordinate and frame telemetry readout.