---
name: Aether Pipeline
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#3a3939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#201f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353534'
  on-surface: '#e5e2e1'
  on-surface-variant: '#e3beb6'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#aa8981'
  outline-variant: '#5b403a'
  surface-tint: '#ffb4a2'
  primary: '#ffb4a2'
  on-primary: '#621100'
  primary-container: '#d43d17'
  on-primary-container: '#fffafa'
  inverse-primary: '#b52700'
  secondary: '#ffb694'
  on-secondary: '#571f00'
  secondary-container: '#c55002'
  on-secondary-container: '#fffbff'
  tertiary: '#f7b89e'
  on-tertiary: '#4c2614'
  tertiary-container: '#9b6851'
  on-tertiary-container: '#fffaff'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdad2'
  primary-fixed-dim: '#ffb4a2'
  on-primary-fixed: '#3c0700'
  on-primary-fixed-variant: '#8a1c00'
  secondary-fixed: '#ffdbcc'
  secondary-fixed-dim: '#ffb694'
  on-secondary-fixed: '#351000'
  on-secondary-fixed-variant: '#7b2f00'
  tertiary-fixed: '#ffdbcd'
  tertiary-fixed-dim: '#f7b89e'
  on-tertiary-fixed: '#331203'
  on-tertiary-fixed-variant: '#673c28'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353534'
  surface-dark: '#0A0A0C'
  border-muted: '#27272A'
  text-muted: '#A1A1AA'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 64px
    fontWeight: '500'
    lineHeight: '1.04'
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '500'
    lineHeight: '1.1'
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '500'
    lineHeight: '1.2'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-mono:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.05em
  label-mono-sm:
    fontFamily: JetBrains Mono
    fontSize: 10px
    fontWeight: '500'
    lineHeight: '1.0'
    letterSpacing: 0.1em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  gap: 16px
  card-padding: 24px
  section-padding: 80px
  container-max: 1280px
---

## Brand & Style

The design system is a high-fidelity, technical framework tailored for an "agentic pipeline" environment. It draws from **Minimalism** and **Modern Corporate** styles but with a **visceral, engineering-grade** edge. The brand personality is authoritative, precise, and evidence-based, evoking the feeling of a sophisticated laboratory or a high-end data processing terminal.

Visuals emphasize "multi-dimensional" data through high-contrast interfaces, deliberate whitespace, and a monochromatic foundation punctuated by a singular, intense orange. The aesthetic is "dark-mode first," utilizing deep blacks and subtle borders to create a sense of infinite digital space where educational pathways are constructed with mathematical certainty.

## Colors

This design system uses a strict "Void" palette. The core is built on `#050505` (Deep Background) and `#0A0A0C` (Secondary Surface). The primary interaction color is a high-heat orange (`#D43D17`), signifying active processing and energy within the pipeline.

The tertiary color (`#3C1908`) is reserved for deep-depth surfaces or subtle background glows to indicate "warm" data areas. Borders must remain disciplined using `#27272A` to maintain structural integrity without breaking the dark immersion. All primary text is absolute white (`#FFFFFF`) to ensure maximum legibility against the dark void.

## Typography

The typography strategy reflects the dual nature of the product: human-centric learning and machine-driven processing. 

- **Inter** is the primary driver for UI, used for headlines and body copy to provide a clean, modern, and accessible experience. Headlines should utilize tighter line-heights and slight negative letter-spacing to feel "engineered."
- **JetBrains Mono** is utilized for technical metadata, "agentic" status updates, and process-oriented labels. This monospaced face signifies that the data being viewed is evidence-based and algorithmically generated.

All labels in JetBrains Mono should be uppercase or sentence case with increased letter spacing to enhance the "technical instrument" feel.

## Layout & Spacing

The layout follows a **fixed-grid** philosophy for desktop to maintain a "control center" appearance, transitioning to a fluid model for mobile.

- **Grid:** A 12-column grid with a 16px gutter. Large sections are separated by 80px of vertical whitespace to allow the "Aether" to breathe.
- **Margins:** Desktop margins are set to a minimum of 40px, while mobile margins scale down to 20px.
- **Rhythm:** Spacing is strictly based on an 8px scale. Padding within cards is 24px to ensure high-density information remains scannable. 
- **Reflow:** On tablet/mobile, complex pipeline visualizations should reflow into vertical stacks, prioritizing the "evidence" labels (Mono font) above the narrative descriptions (Inter font).

## Elevation & Depth

Hierarchy is established through **Tonal Layers** and **Low-Contrast Outlines** rather than traditional shadows. 

- **Z-0 (Background):** `#050505` (The base void).
- **Z-1 (Surface):** `#0A0A0C` with a 1px border of `#27272A`. Used for main content cards.
- **Z-2 (Interactive):** Surfaces that hover or require focus may use the `#3C1908` tertiary color as a very subtle backdrop glow (0px 4px 24px rgba(60, 25, 8, 0.3)).

Avoid heavy drop shadows. Depth should feel like physical hardware layers or illuminated glass panels in a dark room.

## Shapes

The shape language is precise and intentional. 

- **Cards:** Utilize a specific `19px` radius. This non-standard, "sharp-yet-smooth" radius provides a distinctive high-end engineering feel.
- **Controls/Buttons:** Use an `18px` radius to create a slightly more "pinched" look than the cards, or a full **Pill** shape for secondary actions.
- **Data Points:** Small nodes in the roadmap pipeline should be perfect circles or sharp squares to denote different data "states."

## Components

- **Buttons:** Primary buttons use the `#D43D17` background with white text. Secondary buttons use a ghost style with the `#27272A` border. All buttons use the `18px` control radius.
- **Cards:** Background is `#0A0A0C` with a `#27272A` border and `19px` radius. Padding is 24px.
- **Input Fields:** Dark backgrounds (`#050505`) with `#27272A` borders. On focus, the border transitions to the primary orange.
- **Chips/Badges:** Small, technical indicators using JetBrains Mono. They should have a subtle `#27272A` border and can occasionally use a pill-radius (`9999px`).
- **Roadmap Nodes:** Use a vertical or horizontal line (1px, `#27272A`) to connect cards. Active nodes are highlighted with a primary orange glow.
- **Metadata Labels:** Always in JetBrains Mono, 10px-12px, tracking at 0.05em or 0.1em.