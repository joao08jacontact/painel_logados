# Design Guidelines: Portal de Controle de Presença

## Design Approach

**Selected Framework:** Fluent Design System with inspiration from modern workforce management platforms (BambooHR, Gusto, Linear)

**Rationale:** This is a data-intensive enterprise application requiring clarity, efficiency, and reliability. Fluent Design provides excellent patterns for complex tables, forms, and dashboards while maintaining visual sophistication.

**Core Principles:**
- Information hierarchy through clear typography and spacing
- Efficient data visualization with intuitive interactions
- Professional, trustworthy aesthetic suitable for workforce management
- Responsive design that works seamlessly on desktop and tablets

---

## Typography System

**Primary Font:** Inter or Roboto (Google Fonts CDN)
**Secondary Font:** JetBrains Mono for numeric data and codes

**Scale:**
- Page Headers: 2xl (24px), font-semibold
- Section Headers: xl (20px), font-semibold  
- Card Titles: lg (18px), font-medium
- Body Text: base (16px), font-normal
- Table Headers: sm (14px), font-medium, uppercase tracking-wide
- Table Data: sm (14px), font-normal
- Labels/Captions: xs (12px), font-medium
- Metrics/Numbers: Use tabular-nums for alignment

---

## Layout System

**Spacing Units:** Tailwind scale - primary units: 2, 4, 6, 8, 12, 16, 24
- Component padding: p-4 to p-6
- Section spacing: gap-6 to gap-8
- Card spacing: p-6
- Table cell padding: px-4 py-3

**Grid Structure:**
```
Desktop (1280px+):
- Sidebar: w-64 (fixed width, 256px)
- Main content: flex-1 with max-w-7xl container
- Dashboard cards: grid-cols-4 (metrics row)
- Feature sections: grid-cols-2 for charts

Tablet (768px-1279px):
- Sidebar: w-20 (collapsed with icons only)
- Main content: flex-1 with px-6
- Dashboard cards: grid-cols-2
- Charts: grid-cols-1

Mobile (< 768px):
- Sidebar: Hidden, hamburger menu
- Main content: px-4
- All grids: grid-cols-1
```

---

## Component Library

### Navigation Sidebar (Left Menu)
- Fixed position, full height
- Logo/company name at top (h-16 with p-4)
- Navigation items with icons (Heroicons)
- Active state: Highlighted with increased font-weight
- User profile section at bottom with role badge
- Collapse behavior on tablet: Show icons only with tooltips

### Dashboard Metrics Cards
- Grid of 4 cards across desktop (grid-cols-1 md:grid-cols-2 lg:grid-cols-4)
- Each card structure:
  - Icon in top-left (h-10 w-10 rounded-lg with padding)
  - Metric value: 3xl font-bold, tabular-nums
  - Label: sm font-medium
  - Trend indicator: Small arrow icon + percentage change
  - Min height: h-32
- Card types: Total Faltas, Taxa de Presença, Operadores Ativos, Alertas

### Charts Section
- Two-column grid on desktop (grid-cols-1 lg:grid-cols-2)
- Chart containers: Aspect-ratio-video with p-6
- Chart types:
  1. Line chart: Tendência Semanal de Presença
  2. Bar chart: Faltas por Operação
  3. Doughnut: Distribuição de Status
  4. Bar chart: Top 5 Líderes por Taxa de Presença

### Attendance Table (Core Component)
**Table Structure:**
- Sticky header row with sorting capability
- Fixed left columns: Nome, Código, Líder, Operação, Turno (w-48 to w-32)
- Scrollable right section: Date columns (each w-24)
- Min-height for rows: h-12
- Zebra striping for rows

**Filter Bar (Above Table):**
- Horizontal layout with flex-wrap
- Filter inputs: w-48 each with gap-3
- Clear filters button on right
- Compact spacing: py-3 px-4

**Status Dropdowns:**
- Custom dropdown per cell (not native select)
- Status options with visual indicators:
  - Presente (P)
  - Home Office (HO)
  - Falta Injustificada (FI)
  - Atestado (A)
  - Falta Compensação (FC)
  - Demitido (D)
  - Afastado (AF)
  - Férias (F)
  - Dispensa (DP)
- Each status has distinct visual treatment
- Hover shows full label

**Daily Totals Row:**
- Sticky at table bottom
- Shows count per status per day
- Small font (xs) with font-medium

**Add Operator Row:**
- "+ Adicionar Operador" button at table bottom
- Inline form appears when clicked
- Required fields with validation
- Save/Cancel actions

### Cadastro Form (Mass Registration)
- Two-column layout on desktop (grid-cols-1 lg:grid-cols-2)
- Grouped sections:
  1. Informações do Operador (Nome, Código)
  2. Hierarquia (Líder, Operação)
  3. Turno e Data de Início
- Repeater component: Add multiple operators
- Each operator block: border-l-4 with pl-4 and remove button
- Form validation with inline error messages
- Action buttons at bottom: "Adicionar Outro" + "Salvar Todos"

### Admin Panel (User Management)
- Table view of users with columns: Nome, Email, Role, Status
- Role badges: Admin (primary), Líder (secondary)
- Action column: Edit, Delete, Toggle Status icons
- Add user button (top-right)
- Modal for user form overlay

### Authentication Pages
- Centered card layout (max-w-md mx-auto)
- Logo at top (mb-8)
- Form with generous spacing (gap-6)
- Remember me checkbox
- Forgot password link
- Role indicator after successful login

### Buttons & Actions
**Primary Actions:**
- px-6 py-3, rounded-lg, font-medium
- Icon + text combination where applicable

**Secondary Actions:**
- px-4 py-2, rounded-md, font-normal
- Outline style

**Icon-only Buttons:**
- w-10 h-10, rounded-md
- For table actions and utilities

**Export Button:**
- Icon: Document/Download
- Position: Top-right of table section
- Dropdown for format selection (Excel/CSV)

### Alerts & Notifications
- Toast notifications: Fixed top-right
- Alert badges in cards: Absolute top-right position
- Warning indicators: Triangle icon + count for high absence rate
- Threshold: > 20% absence rate shows warning

### Status Indicators
Visual treatment for each status (using backgrounds, borders, or badges):
- Use rounded-md pill shapes for status badges
- Include abbreviated text or icon
- Consistent sizing: px-2 py-1 text-xs

---

## Responsive Behavior

**Breakpoints:**
- Mobile: < 768px
- Tablet: 768px - 1279px
- Desktop: ≥ 1280px

**Table Responsiveness:**
- Desktop: Full horizontal scroll with sticky columns
- Tablet: Compact view with scrolling
- Mobile: Card-based view (transform table rows to cards)

**Navigation:**
- Desktop: Always visible sidebar
- Tablet: Collapsed to icons
- Mobile: Hidden with hamburger menu overlay

---

## Images

No hero images required. This is a data-focused application.

**Icons Only:**
- Dashboard metrics: Use Heroicons (chart-bar, users, calendar, exclamation-triangle)
- Navigation: Heroicons (home, user-plus, cog, logout)
- Table actions: Heroicons (pencil, trash, filter, download)
- Status indicators: Simple geometric shapes or letter abbreviations

---

## Accessibility

- Keyboard navigation for entire table
- ARIA labels for all interactive elements
- Focus indicators with 2px outline
- Color is not the only indicator (use text + icons)
- Minimum touch target: 44px height for mobile
- Form labels always visible
- Error messages with clear instructions

---

This design prioritizes clarity, efficiency, and professional aesthetics suitable for daily workforce management tasks while maintaining visual interest through thoughtful spacing, typography hierarchy, and strategic use of data visualization.