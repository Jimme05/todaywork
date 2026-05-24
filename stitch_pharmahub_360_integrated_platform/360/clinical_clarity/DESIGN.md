---
name: Clinical Clarity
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
  on-surface-variant: '#444651'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#757682'
  outline-variant: '#c5c5d3'
  surface-tint: '#4059aa'
  primary: '#00236f'
  on-primary: '#ffffff'
  primary-container: '#1e3a8a'
  on-primary-container: '#90a8ff'
  inverse-primary: '#b6c4ff'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#3e2400'
  on-tertiary: '#ffffff'
  tertiary-container: '#5c3800'
  on-tertiary-container: '#ef9900'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dce1ff'
  primary-fixed-dim: '#b6c4ff'
  on-primary-fixed: '#00164e'
  on-primary-fixed-variant: '#264191'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
  code-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 0.5rem
  sm: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  gutter: 1.5rem
  margin-mobile: 1rem
  margin-desktop: 2.5rem
---

## Brand & Style
The design system is engineered to bridge the gap between retail healthcare and enterprise pharmacy management. The brand personality is **clinical, authoritative, and empathetic**, prioritizing information density in the dashboard without sacrificing the approachability required for the consumer application.

The design style follows a **Corporate / Modern** aesthetic with a strong emphasis on **Minimalism**. It utilizes expansive white space to reduce cognitive load—crucial when dealing with medical dosages and inventory data. Visual hierarchy is established through precise typography and a strict adherence to a "safety-first" layout, ensuring that critical health alerts and data points are immediately identifiable.

## Colors
The palette is rooted in medical reliability. **Trustworthy Navy Blue (#1E3A8A)** is used for primary actions, navigation headers, and authoritative text to instill confidence. **Healing Green (#10B981)** serves as the secondary color, representing health, "go" states, and successful prescription fills. 

A **Tertiary Amber (#F59E0B)** is included specifically for warnings, pending approvals, or low-stock alerts. The neutral scale leans toward cool grays to maintain a sterile, modern environment. The background utilizes a very soft gray (#F8FAFC) to distinguish the canvas from white surface containers, providing a subtle "layered" feel without heavy shadows.

## Typography
**Inter** is the sole typeface for this design system, chosen for its exceptional legibility in both large-scale marketing headings and small-scale data tables. 

For the **Admin Dashboard**, the system leans heavily on `body-sm` and `label-sm` to maximize information density. For the **Customer App**, `body-lg` and `headline-lg` are preferred to create an open, inviting atmosphere. Monospaced type (JetBrains Mono) is reserved strictly for SKU numbers, prescription IDs, and dosage quantities to prevent character confusion (e.g., 0 vs O).

## Layout & Spacing
The system employs a **Fluid Grid** for the Customer App and a **Fixed Sidebar / Fluid Content** model for the Admin Dashboard. 

- **Customer App:** Uses a 4-column grid on mobile and a 12-column centered grid on desktop (max-width 1280px). 
- **Admin Dashboard:** Uses a 12-column grid with a fixed 280px left navigation. It prioritizes a horizontal flow for wide data tables.

A strict 4px baseline shift is used. Gutters are locked at 24px (`md`) to ensure that medical data remains distinct and doesn't "bleed" into adjacent columns. Vertical rhythm is generous in consumer views but tightened in the dashboard to reduce scrolling during inventory audits.

## Elevation & Depth
Depth is communicated through **Tonal Layers** and **Ambient Shadows**. 

1. **Level 0 (Floor):** Background color (#F8FAFC).
2. **Level 1 (Card/Surface):** White (#FFFFFF) with a 1px border (#E2E8F0).
3. **Level 2 (Hover/Active):** White with a soft, diffused shadow (0px 4px 12px rgba(30, 58, 138, 0.05)).
4. **Level 3 (Modals/Popovers):** White with a prominent shadow (0px 12px 32px rgba(0, 0, 0, 0.1)).

In the Admin Dashboard, we minimize shadows to maintain a "flat" professional look, using 1px borders for separation. In the Customer App, shadows are used more liberally on product cards to make them feel "shippable" and tactile.

## Shapes
This design system uses **Soft (0.25rem)** roundedness. This "Semi-Square" approach maintains a professional, institutional feel suitable for a pharmacy, while avoiding the harshness of sharp corners. 

- **Small Components:** Checkboxes and small tags use 4px (0.25rem).
- **Standard Components:** Buttons and Input fields use 8px (0.5rem).
- **Container Components:** Product cards and dashboard widgets use 12px (0.75rem).

## Components
- **Buttons:** Primary buttons use a solid Navy Blue fill with white text. Secondary buttons use a Healing Green outline. All buttons have a minimum height of 44px for accessibility.
- **Input Fields:** Use a 1px border (#CBD5E1) that transitions to Primary Navy on focus. Labels are always persistent above the field in `label-sm`.
- **Status Chips:** Use a "Pastel Background + Dark Text" formula. For example, a "Delivered" chip uses a light green background with dark green text.
- **Data Tables (Admin Only):** Row height is 52px. Zebra striping is avoided; instead, use 1px horizontal dividers. Headers are sticky and use the `label-md` style with a light gray background.
- **Product Cards (Customer Only):** Image-first layout. The price is always displayed in `headline-md` Navy Blue to ensure clarity.
- **Prescription Timeline:** A specialized vertical stepper component for the customer app to track "Ordered > Processing > Out for Delivery."