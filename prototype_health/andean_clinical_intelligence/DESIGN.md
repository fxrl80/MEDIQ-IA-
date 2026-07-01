---
name: Andean Clinical Intelligence
colors:
  surface: '#f8f9ff'
  surface-dim: '#d0dbed'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e6eeff'
  surface-container-high: '#dee9fc'
  surface-container-highest: '#d9e3f6'
  on-surface: '#121c2a'
  on-surface-variant: '#414753'
  inverse-surface: '#27313f'
  inverse-on-surface: '#eaf1ff'
  outline: '#727785'
  outline-variant: '#c1c6d5'
  surface-tint: '#005cbc'
  primary: '#0056b0'
  on-primary: '#ffffff'
  primary-container: '#0f6edb'
  on-primary-container: '#f4f5ff'
  inverse-primary: '#abc7ff'
  secondary: '#006591'
  on-secondary: '#ffffff'
  secondary-container: '#39b8fd'
  on-secondary-container: '#004666'
  tertiary: '#943e00'
  on-tertiary: '#ffffff'
  tertiary-container: '#bb5000'
  on-tertiary-container: '#fff3ef'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d7e2ff'
  primary-fixed-dim: '#abc7ff'
  on-primary-fixed: '#001b3f'
  on-primary-fixed-variant: '#004590'
  secondary-fixed: '#c9e6ff'
  secondary-fixed-dim: '#89ceff'
  on-secondary-fixed: '#001e2f'
  on-secondary-fixed-variant: '#004c6e'
  tertiary-fixed: '#ffdbcb'
  tertiary-fixed-dim: '#ffb691'
  on-tertiary-fixed: '#341100'
  on-tertiary-fixed-variant: '#793100'
  background: '#f8f9ff'
  on-background: '#121c2a'
  surface-variant: '#d9e3f6'
typography:
  display-lg:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
  headline-lg:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-md:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 20px
    fontWeight: '400'
    lineHeight: 30px
  body-md:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  label-md:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: 0.02em
  button:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  touch-target: 48px
  margin-mobile: 16px
  margin-tablet: 32px
  gutter: 24px
---

## Brand & Style
The design system is engineered for high-stakes clinical environments in rural Peru, specifically tailored for health technicians operating on tablets. The personality is **authoritative yet empathetic**, bridging the gap between advanced AI capabilities and the human touch required in community health outposts (*postas*).

The aesthetic follows a **Modern-Professional** direction with a focus on high legibility and touch-target optimization. It prioritizes clarity over decoration, using ample whitespace to reduce cognitive load during patient triaging. The interface must feel reliable in low-connectivity scenarios, utilizing clear visual cues for system status and cultural inclusivity through bilingual support (Spanish/Quechua).

## Colors
The palette is rooted in "Salud Blue" to establish immediate clinical trust. Semantic colors are strictly mapped to the Manchester Triage System logic to assist technicians in rapid decision-making:
- **Primary (#0F6EDB):** Used for main actions and branding.
- **Emergency (#DC2626):** High-urgency alerts and critical vital signs.
- **Priority (#F59E0B):** Non-life-threatening but urgent cases.
- **Consultation (#0EA5E9):** Standard clinical flow and inquiries.
- **Self-Care (#16A34A):** Positive outcomes and preventative health guidance.

Neutral tones prioritize high contrast (AA/AAA compliance) against a soft off-white background to prevent eye strain during long shifts.

## Typography
This design system utilizes **Atkinson Hyperlegible Next** across all roles. This font was specifically designed for low-vision readers and high-stress environments, making it ideal for rural health workers who may be viewing screens in varying lighting conditions (glare or low light).

- **Baseline Body Text:** Set to 18px (md) or 20px (lg) to ensure comfortable reading on tablet devices.
- **Headlines:** Use bold weights to clearly define the start of new clinical sections.
- **Quechua Support:** Typography settings must account for specific characters and longer word lengths inherent in Quechua translations.

## Layout & Spacing
The layout follows a **Fluid Grid** model optimized for landscape and portrait tablet orientations. 
- **Touch-First Design:** All interactive elements must adhere to a minimum 48x48px touch target to accommodate use with gloves or in motion.
- **Content Flow:** Use a single-column layout for patient intake forms on mobile, and a 2-column "Context/Action" layout on tablets.
- **Safe Areas:** Generous 32px margins on tablets prevent thumb-overlap during handheld use.
- **Visual Rhythm:** An 8px linear scale governs all padding and margins to maintain strict alignment and clinical order.

## Elevation & Depth
The design system uses **Tonal Layers** rather than heavy shadows to maintain a clean, "sterile" clinical feel. 
- **Level 0 (Background):** #F9FAFB.
- **Level 1 (Cards):** Pure white with a 1px border (#E5E7EB) and a very soft, diffused shadow (4px blur, 2% opacity) to provide a tactile "lift" for clinical data modules.
- **Level 2 (Modals/Overlays):** 12px blur shadows with a slightly darker stroke to ensure the user's focus is locked on the urgent task at hand.

## Shapes
A **Rounded (0.5rem / 8px)** shape language is used throughout. This softens the technical nature of the AI-driven tool, making it feel more approachable for patients while maintaining a professional structure.
- **Inputs & Buttons:** Use the standard 8px radius.
- **Selection Chips:** Use "rounded-xl" (24px) for a pill-shaped look that distinguishes them from actionable buttons.

## Components
- **Primary Buttons:** Large (min-height 56px), solid #0F6EDB fill with white text. High-contrast and centered for primary clinical actions (e.g., "Confirm Diagnosis").
- **Clinical Cards:** White surfaces containing patient data. Headers in cards use semantic color-coded left borders (4px width) to indicate triage status at a glance.
- **Input Fields:** Large text entries with 16px persistent labels. Borders thicken to 2px Primary Blue on focus to assist users with motor-control challenges.
- **Language Switcher:** A prominent toggle in the top-right header, clearly labeled "Español / Runasimi (Quechua)" using a globe icon.
- **Connectivity Indicator:** A persistent status bar icon (Top Bar). 
  - *Green:* Online (Cloud Sync).
  - *Amber:* Local Mode (Sync Pending).
  - *Red:* Disconnected.
- **Triage Chips:** Small color-coded indicators (Red/Orange/Green) used in lists to categorize patient urgency.
- **IA Insights:** Distinctively styled cards with a light #F0F9FF background and #0F6EDB border to indicate "AI-Generated Suggestion."