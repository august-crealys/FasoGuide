# NEXT TASK — BUILD THE FASOGUIDE DESIGN SYSTEM

The proposed FasoPulse visual direction is approved as the creative direction for the FasoGuide product.

Important naming clarification:
- Product brand: FasoGuide.
- Creative direction: FasoPulse.
- Do not display FasoPulse as the product name.

Your next task is to translate this visual direction into a complete, production-ready Design System.

## PHASE 1 — PROJECT AUDIT

Before modifying anything:

1. Inspect the entire existing project structure.
2. Identify the frontend framework and styling architecture.
3. Inspect existing global styles, components, fonts, assets and dependencies.
4. Identify existing reusable components.
5. Identify inconsistencies and technical constraints.
6. Preserve existing business logic and functionality.

Do not modify application pages yet.

## PHASE 2 — DESIGN TOKENS

Create a centralized token architecture using the approved palette:

- Faso Green: #146C54
- Mango: #F2B84B
- Coral: #E05A47
- Horizon Blue: #2F6F9F
- Cream: #F7F3EA
- Ink: #17251F
- Success: #23865D
- Confirmation: #C98A23

Define semantic tokens for backgrounds, surfaces, typography, borders, actions, status indicators and interactive states.

Include:
- Light theme.
- Dark theme only if it makes sense for the product.
- Typography scale.
- Spacing scale.
- Border radius.
- Shadows.
- Breakpoints.
- Transitions.
- Focus states.
- Elevation levels.

Test color contrast against WCAG 2.2 AA.

## PHASE 3 — TYPOGRAPHY

Evaluate Sora, Manrope, Inter and DM Sans.

Choose an appropriate typography strategy considering:
- Readability.
- Performance.
- Low-bandwidth environments.
- Brand identity.
- French-language content.
- Long administrative explanations.

Avoid unnecessary font downloads.

## PHASE 4 — COMPONENT LIBRARY

Build reusable components with consistent variants and states:

- Button
- Input
- SearchInput
- Select
- Checkbox
- Radio
- Badge
- Card
- Navigation
- BottomNavigation
- Header
- Modal
- Dialog
- Alert
- Toast
- Tooltip
- ProgressIndicator
- Skeleton
- EmptyState
- ErrorState
- VerificationStatus

Each component must have:
- A clear purpose.
- Consistent dimensions.
- Responsive behavior.
- Accessible markup.
- Keyboard support where relevant.
- Hover, focus, active and disabled states.
- Loading and error states where applicable.

Avoid unnecessary abstraction and component duplication.

## PHASE 5 — DOCUMENTATION

Document the Design System, its tokens, component variants, accessibility requirements and usage rules.

## PHASE 6 — VALIDATION

Verify:
- Responsive behavior.
- Accessibility.
- Contrast.
- Component consistency.
- Keyboard navigation.
- Reduced-motion support.
- Performance.
- Maintainability.

Do not claim that tests passed unless you actually ran them.

## STRICT RULES

- Do not redesign existing application pages yet.
- Do not delete existing features.
- Do not change API integrations.
- Do not modify business logic.
- Do not introduce unnecessary dependencies.
- Do not invent new brand colors.
- Do not use decorative elements without a clear purpose.

At the end, provide a report of the files created or modified, the architecture chosen, the components implemented and the remaining issues.

Wait for my approval before proceeding to the redesign of the application screens.