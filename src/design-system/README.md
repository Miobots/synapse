# Synapse design system

These tokens and UI primitives are extracted from `design_refrence/Synapse mobile.html`. The HTML
contains both a small CSS frame stylesheet and a bundled React Native UI; the in-app styles and
palette are in that bundled UI. The token values below preserve those visual choices for future
screens.

The foundation is intentionally isolated. Existing screens still use `src/theme.ts` and
`ThemeContext`; this provider is not mounted in `App.tsx`, and the components in `src/components/ui`
are not wired into production screens yet.

## Color

| Role | Light | Dark |
| --- | --- | --- |
| Background | `#FAF9F5` | `#202938` |
| Surface | `#FFFFFF` | `#293446` |
| Primary text | `#232C3C` | `#F6F6ED` |
| Secondary text | `#586377` | `#CCD3DE` |
| Border/divider | `#E1E3E3` | `#455269` |
| Brand | `#334EB7` | `#B4C4FF` |
| Selected surface | `#E6EAFC` | `#374764` |
| Success text / surface | `#23634D` / `#DCEDDF` | `#A9DCC4` / `#294B42` |
| Warning text / surface | `#744D12` / `#FAEAB1` | `#F7D597` / `#56492D` |
| Error text / surface | `#923C33` / `#F6DFD6` | `#F7B6A8` / `#4B3838` |
| Informational accent | `#334EB7` / `#E6EAFC` | `#B4C4FF` / `#374764` |

Other reusable pastel surfaces are mint `#DCEDDF`, butter `#FAEAB1`, lavender `#E7E2F5`, and sky
`#DFE8FB` in light mode, with darker counterparts in the token module. Primary and danger action
fills use the prototype’s button colors `#344FB9` and `#963D35`; keyboard focus uses `#4462BF`.
The sheet backdrop is `rgba(23,33,54,0.46)`.

The browser-only phone surround uses a separate `#E7EAF3` canvas with a `#F5F4ED` to `#E2E8F4`
gradient. It is not an app surface and is not applied by the native components.

## Typography

The prototype embeds Inter Regular, SemiBold, and Bold, and the app already loads those font files.
The type scale is 11, 12, 13, 14, 15, 16, 18, 21, 22, 23, and 32 px. Typical hierarchy is 32 px
display, 21 px section headings, 18–23 px titles, 14–16 px body/input text, and 11–13 px supporting
labels. The bundled text primitive uses weights 400, 600, and 700, line height
`ceil(fontSize × 1.36)`, and tracking of -1.2 px at 26 px and above, -0.45 px from 18 px, and
-0.12 px below 18 px.

## Spacing, shape, and elevation

The recurring base rhythm is 4, 8, 12, 16, 20, and 24 px. The UI also uses purposeful component
values: 5–7 px label/chip gaps, 10 px row gaps, 13 px field/banner padding, 14 px button padding,
18–19 px section/sheet spacing, and 27 px empty-state padding.

- Cards: 16 px padding, 12 px internal gap, 20 px radius, 1 px border.
- Buttons: 47 px minimum height, 14 px radius, 14 px horizontal padding.
- Fields: 48 px minimum height, 12 px radius, 13 px horizontal padding.
- List rows: 54 px minimum height, 10 px vertical padding; leading icon tiles are 40 px square with
  13 px radius.
- Shortcuts: 17 px radius, 14 px vertical padding, 7 px icon/label gap.
- Badges: 20 px pill radius, 10 px horizontal and 5 px vertical padding.
- Bottom sheets: 25 px top radius, 39 × 4 px handle, 19 px horizontal content padding, and bottom
  padding that respects the safe area.
- Touch targets are at least 44 px. Common icon sizes are 13, 17, 18, 20, 22, 24, and 27 px.
- App cards use a border rather than a shadow. The CSS `0 15px 50px #25385627` shadow belongs to
  the desktop phone-frame mockup, not to in-app surfaces.

## Reusable primitives

`src/components/ui` contains typography, surfaces, primary/secondary/icon buttons, badges,
section headers, list rows, action shortcuts, filter chips, feedback banners, form fields, screen
headers, and a safe-area-aware bottom sheet. Components read from `useDesignTokens`; wrap a future
redesigned subtree in `DesignSystemProvider` to select the light or dark prototype palette.

These general-purpose controls do not replace the production capability state machine. Capability-
driven actions must continue to use the existing `Capability` component, which provides the app’s
available/degraded/unavailable states and human-readable explanations.
