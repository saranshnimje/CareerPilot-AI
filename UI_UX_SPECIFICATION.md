# CareerPilot AI — UI/UX Specification

## 1. Design Direction
Premium SaaS: clean, modern, professional. Consistent spacing, modern typography, professional color system, beautiful data viz, subtle animations, accessible, responsive. Light + dark themes. Do not copy existing products.

## 2. Design Tokens
- Colors: neutral slate base + primary indigo/violet accent; semantic success/warning/danger/info.
- Typography: Inter (or system). Scale: 12/14/16/18/20/24/30/36.
- Spacing: 4px base (Tailwind default).
- Radius: 8px (md), 12px (lg), 16px (xl).
- Shadows: subtle, layered.
- Motion: 150-250ms ease; respect prefers-reduced-motion.

## 3. Layout
- Public: top nav + hero + sections + footer.
- Authenticated: collapsible sidebar (icons+labels), top bar (search, notifications, theme, avatar), main content with max-width container, breadcrumbs.
- Responsive: sidebar → bottom nav/drawer on mobile.

## 4. Component Library
shadcn/ui (Radix) components: Button, Input, Textarea, Select, Checkbox, Radio, Switch, Dialog, Sheet, Drawer, DropdownMenu, Tabs, Accordion, Card, Badge, Avatar, Tooltip, Popover, Toast, Progress, Skeleton, Table, Chart (Recharts wrapper).

## 5. Public Pages
1. Landing — hero, value props, how it works, career categories preview, testimonials (optional), CTA.
2. Features — feature grid with descriptions.
3. How it works — 4-step journey.
4. Career categories — public catalog preview.
5. About — mission, team.
6. Login.
7. Register.

## 6. Authenticated Pages
1. Overview Dashboard.
2. My Profile.
3. Explore Careers.
4. Career Details.
5. Career Comparison.
6. Assessments (list + take).
7. Assessment Results.
8. Skill Gap Analysis.
9. My Learning Roadmap.
10. Roadmap Task Details.
11. Learning Resources.
12. Project Discovery.
13. Project Details.
14. My Projects.
15. Progress Analytics.
16. Interview Preparation.
17. Mock Interview.
18. AI Career Companion.
19. Notifications.
20. Settings.
Plus Onboarding (multi-step) before dashboard.

## 7. Dashboard (Overview) Content
- Welcome message (name).
- Current career goal.
- Profile completion.
- Overall progress ring.
- Current roadmap stage + progress bar.
- Next Best Action card (primary CTA).
- Skill development summary (mini chart).
- Recommended projects (3 cards).
- Recent activity feed.
- Upcoming milestones.
- AI career insights card.

## 8. Key Flows & States
- Every list: loading (skeleton), empty (illustration + CTA), error (retry).
- Forms: inline validation, submit loading, success toast.
- AI actions: loading spinner + "AI is thinking", fallback badge if not configured.
- Destructive actions: confirmation dialog.

## 9. Accessibility
- WCAG 2.1 AA target.
- Keyboard navigation, focus rings, skip link.
- ARIA labels on icon buttons.
- Color contrast >= 4.5:1.
- Reduced motion support.

## 10. Data Visualization
- Recharts: line (activity), bar (skill scores), radar (skill profile), progress rings.
- Consistent chart colors from tokens.

## 11. Responsive Breakpoints
- sm 640, md 768, lg 1024, xl 1280, 2xl 1536.

## 12. Empty/Placeholder Policy
No decorative empty pages. Every visible action works or is marked "Coming soon" with tooltip.