# RepLink Design Guidelines

## Design Approach

**Reference Strategy: Sports Highlight Reels + Achievement Showcases**
Primary inspiration from ESPN highlight aesthetics, Nike athlete campaigns, and LinkedIn achievement celebrations. The design combines athletic energy with professional credibility through bold typography, dynamic imagery, and recognition-focused layouts.

**Core Principle:** Every scroll reveals inspiring achievement moments that motivate users to engage and aspire to be featured.

---

## Typography System

**Primary Font:** Outfit (Google Fonts) - Bold, modern geometric sans for headlines
**Secondary Font:** Inter (Google Fonts) - Clean, readable for body text

**Hierarchy:**
- Hero Headlines: Outfit 800, 72px desktop / 48px mobile, tracking tight (-0.02em)
- Section Headers: Outfit 700, 48px desktop / 36px mobile
- Card Titles: Outfit 600, 24px desktop / 20px mobile
- Achievement Badges: Outfit 700, 18px uppercase, tracking wide (0.08em)
- Body Text: Inter 400, 18px desktop / 16px mobile, line-height 1.6
- Captions: Inter 500, 14px, tracking slight (0.01em)

---

## Layout System

**Spacing Units:** Tailwind units of 3, 4, 6, 8, 12, 16, 20, 24 (p-3, m-8, gap-6, etc.)

**Container Strategy:**
- Full-bleed sections: w-full with max-w-7xl inner containers
- Content sections: max-w-6xl for optimal reading
- Recognition grids: max-w-7xl for generous display

**Responsive Grid Patterns:**
- Recognition Cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Featured Performers: grid-cols-1 lg:grid-cols-2 (larger cards)
- Achievement Stats: grid-cols-2 md:grid-cols-4
- Mobile: Always single column, generous spacing

---

## Component Library

### Navigation
**Desktop:** Full-width horizontal with backdrop-blur-xl, sticky positioning, container max-w-7xl
- Logo left, nav center, CTA right (Join RepLink, Get Recognized)
- Nav links: Inter 500, 16px with subtle underline hover
- Height: 80px

**Mobile:** Slide-in menu, hamburger icon, full-screen overlay with stacked links

### Hero Section (Homepage)
**Layout:** Full viewport height (min-h-screen), split layout on desktop
- Left: Bold headline + subheadline + dual CTAs (stacked on mobile)
- Right: Dynamic recognition collage (3-4 overlapping achievement images)
- Background: Subtle diagonal gradient overlay

**CTAs:** Large buttons (px-8 py-4) with blur backdrop (backdrop-blur-md bg-white/10)

### Recognition Cards (Primary Component)
**Structure:** Poster-style cards with achievement image dominant
- Aspect ratio: 4:5 portrait orientation
- Top: Achievement badge (Golden Door, Top Seller) with subtle blur background
- Bottom third: Gradient overlay with rep name, organization, achievement stats
- Border radius: rounded-xl
- Hover state: Subtle lift (translate-y-1), increased shadow

**Card Variations:**
- Featured cards: Larger size (lg:col-span-2), horizontal layout option
- Standard grid cards: Uniform size for masonry feel
- Compact cards: Smaller for dense recognition walls

### Leaderboard Section
**Layout:** Full-width table-style alternating with large card highlights
- Top 3: Extra large cards with prominent stats (deals closed, revenue, doors knocked)
- Ranks 4-10: Condensed list format with avatar + stats horizontal layout
- Ranking badges: Circular with gradient backgrounds (gold/silver/bronze treatment)

### Achievement Badge System
**Types:** Golden Door, Top Seller, Rookie of Month, Team Leader, 100 Club
**Design:** Pill-shaped tags with icon + text, semi-transparent backgrounds with blur
**Placement:** Top-left or top-right of recognition cards
**Size:** px-4 py-2, text-sm font-bold

### Stats Display
**Format:** Large numbers (Outfit 700, 48px) with small labels underneath (Inter 400, 14px)
**Layout:** Horizontal row on desktop, 2-column grid on mobile
**Examples:** "2,847 Doors Knocked", "$127K Revenue", "94% Close Rate"

### Community Wall
**Layout:** Masonry grid (Pinterest-style) of recognition photos
- Varied heights for visual interest
- 3 columns desktop, 2 tablet, 1 mobile
- Gap: gap-4
- Infinite scroll or Load More functionality

**Photo Treatment:**
- Overlay: Gradient from transparent to dark on bottom third
- Text overlay: Rep name + achievement in white
- Hover: Zoom image slightly (scale-105), reveal full stats

### Call-to-Action Sections
**Design:** Full-width bold sections between content
- Large headline (Outfit 700, 56px)
- Supporting text (Inter 400, 20px)
- Primary + Secondary CTAs side-by-side (desktop), stacked (mobile)
- Background: Solid with subtle texture or achievement photo with heavy overlay

### Footer
**Structure:** Three-column layout (About, Resources, Recognition)
- Newsletter signup: Email input + submit in single row
- Social proof: "Join 5,000+ top performers" with small avatars
- Social links with icons
- Quick stats: Total recognitions, active reps, organizations
- Legal links: Small, Inter 400, 14px

---

## Page Structures

### Homepage Sections (7 sections):
1. Hero with dynamic recognition collage
2. Recognition Wall (12-card masonry grid of recent achievements)
3. Top Performers Leaderboard
4. How It Works (3-column process with numbered steps + icons)
5. Featured Organizations (logo wall + testimonials)
6. Community Stats Banner (4 large metrics)
7. Final CTA + Footer

### Recognition Page Sections (6 sections):
1. Achievement Hero (Featured rep of the week, large image + stats)
2. Filter Bar (Achievement type, organization, time period dropdowns)
3. Recognition Grid (infinite scroll of all achievements)
4. Monthly Highlights (carousel of standout performers)
5. Submit Achievement CTA
6. Footer

---

## Animations

**Minimal, Purposeful Motion:**
- Recognition cards: Subtle hover lift (duration-200)
- Page load: Stagger-in for card grids (delay increments)
- Stats counters: Count-up animation on scroll into view
- Image hover: Gentle zoom (scale-105, duration-300)

**NO scroll-triggered animations, parallax, or excessive motion.**

---

## Images

**Large Hero Image:** YES - Dynamic collage of 3-4 achievement photos overlapping at angles

**Image Inventory:**
1. **Hero Collage (Homepage):** 4 high-energy achievement photos - handshakes, award presentations, team celebrations, door knocking action shots
2. **Recognition Cards:** Individual achievement photos - reps with awards, Golden Door moments, milestone celebrations (100+ needed for comprehensive showcase)
3. **Featured Rep (Recognition Page Hero):** Single large portrait with achievement context
4. **Organization Logos:** Partner company logos for credibility section (12-16 logos)
5. **Community Wall:** Diverse recognition moments - candid celebration photos, award ceremonies, team gatherings (50+ for masonry grid)
6. **Background Textures:** Subtle paper/poster textures for section backgrounds

**Image Placement:**
- Hero: Right side (desktop), above fold (mobile)
- Recognition cards: Full card background
- Community wall: Masonry grid throughout
- Achievement page hero: Full-width background with overlay
- Organization section: Logo grid with light backgrounds

All images should feel authentic, high-energy, and aspirational - not stock photos but real achievement moments.