---
name: Precision Analytics Pro
colors:
  surface: '#f7f9fc'
  surface-dim: '#d8dadd'
  surface-bright: '#f7f9fc'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f7'
  surface-container: '#eceef1'
  surface-container-high: '#e6e8eb'
  surface-container-highest: '#e0e3e6'
  on-surface: '#191c1e'
  on-surface-variant: '#454651'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f4'
  outline: '#757682'
  outline-variant: '#c5c5d3'
  surface-tint: '#4559a9'
  primary: '#001b66'
  on-primary: '#ffffff'
  primary-container: '#1b3281'
  on-primary-container: '#8a9ef3'
  inverse-primary: '#b7c4ff'
  secondary: '#555f71'
  on-secondary: '#ffffff'
  secondary-container: '#d6e0f6'
  on-secondary-container: '#596376'
  tertiary: '#192435'
  on-tertiary: '#ffffff'
  tertiary-container: '#2f3a4c'
  on-tertiary-container: '#99a4b9'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dde1ff'
  primary-fixed-dim: '#b7c4ff'
  on-primary-fixed: '#001453'
  on-primary-fixed-variant: '#2b418f'
  secondary-fixed: '#d9e3f9'
  secondary-fixed-dim: '#bdc7dc'
  on-secondary-fixed: '#121c2c'
  on-secondary-fixed-variant: '#3d4759'
  tertiary-fixed: '#d8e3fa'
  tertiary-fixed-dim: '#bcc7dd'
  on-tertiary-fixed: '#111c2c'
  on-tertiary-fixed-variant: '#3c475a'
  background: '#f7f9fc'
  on-background: '#191c1e'
  surface-variant: '#e0e3e6'
typography:
  h1:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  h2:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 20px
  data-lg:
    fontFamily: Roboto Mono
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: -0.02em
  data-md:
    fontFamily: Roboto Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 16px
  margin: 24px
  navbar_height: 56px
  container_max_width: 1440px
---

## Brand & Style
The design system is engineered for B2B data monitoring environments where high information density and rapid cognitive processing are critical. The brand personality is authoritative, reliable, and strictly professional, prioritizing utility over decoration.

The design style follows a **Corporate / Modern** movement, drawing inspiration from high-performance dashboard patterns. It utilizes a structured information hierarchy to minimize cognitive load, ensuring that critical data points are immediately distinguishable from UI controls. The aesthetic is clean and efficient, favoring structural alignment and subtle depth to organize complex datasets.

## Colors
The palette is anchored by **Deep Navy Blue (#1B3281)** for primary actions, active states, and focus indicators. This color provides a high-contrast anchor against the **Ultra-light Gray (#F5F7FA)** background.

- **Backgrounds:** The primary canvas uses a soft gray to reduce eye strain during long monitoring sessions.
- **Surfaces:** Cards and containers use pure white (#FFFFFF) to create a clear "layering" effect.
- **Semantic Logic:** Success states use a low-saturation green to remain professional. Negative values and critical alerts utilize a high-visibility orange-red to ensure immediate user attention.
- **Navigation:** The top navbar uses a dark theme (#001529) to visually separate global configuration from content.

## Typography
This design system employs a dual-font strategy. **Inter** is used for all UI text, labels, and instructional content due to its exceptional legibility at small sizes. 

For all numeric values, timestamps, and data indicators, **Roboto Mono** is strictly required. The monospaced nature ensures that columns of numbers align perfectly in tables and dashboards, allowing for easier vertical scanning and comparison of fluctuating metrics.

## Layout & Spacing
The system utilizes a **12-column fluid grid** for internal content dashboards, ensuring flexibility across various monitor resolutions. A fixed-width constraint of 1440px is recommended for centralized reports to prevent excessive line lengths.

The rhythm is based on a **4px baseline grid**. Gutters between data cards are set to 16px, while the outer page margins are 24px. The top navigation bar is fixed at a height of 56px to maximize vertical screen real estate for data visualization.

## Elevation & Depth
Depth is achieved through **low-contrast outlines** and **ambient shadows**. 
- **Tier 1 (Surface):** The background (#F5F7FA) is the lowest level.
- **Tier 2 (Cards):** White surfaces use a subtle 1px border (#E8E8E8) and an ultra-diffused shadow (`0 2px 8px rgba(0,0,0,0.04)`) to appear slightly raised.
- **Tier 3 (Overlays):** Dropdowns and modals use a more pronounced shadow (`0 6px 16px rgba(0,0,0,0.08)`) to indicate temporary interaction.
Avoid heavy blurs or vibrant shadows to maintain the serious, data-centric atmosphere.

## Shapes
The design system uses a **Soft** shape language. Standard UI elements like buttons, input fields, and cards carry a 4px (0.25rem) corner radius. This maintains a precise, engineering-focused look while avoiding the harshness of sharp corners. Larger containers or modals may use up to 8px (0.5rem) for a more refined appearance.

## Components
- **Buttons:** Primary buttons use the Deep Navy Blue background with white text. Secondary buttons use a white background with a light gray border. Small 4px border-radius across all sizes.
- **Cards:** Pure white background. Title areas should be separated by a 1px horizontal divider (#F0F0F0). Use 24px internal padding for standard layouts.
- **Data Tables:** High-density rows (32px or 40px height). Header cells use a light gray background (#FAFAFA) and Roboto Mono for numeric columns.
- **Input Fields:** 1px border (#D9D9D9) that transitions to Deep Navy Blue on focus. Labels are Inter (12px, Semi-bold).
- **Chips/Status Tags:** Use low-saturation background tints of semantic colors (e.g., success uses a very pale green background with dark green text) for subtle but clear status indication.
- **Navigation:** Top navbar items should have a clear "active" state indicated by a Deep Navy Blue bottom border or a subtle background highlight.