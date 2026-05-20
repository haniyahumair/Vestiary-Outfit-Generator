# Outfit Generator Web App - PRD

## Product Overview
An AI-powered outfit recommendation platform that lets users build a digital wardrobe, visualize outfits on a human figure, and get context-aware outfit suggestions based on vibe, weather, occasion, and social context.

**Stack:** React/Next.js, Supabase, Claude API (via Anthropic API), TypeScript
**Design System:** Modern pixelated aesthetic (blues/greens) for camera/upload + wardrobe overlay, minimalist wardrobe gallery
**Target User:** Fashion-conscious individuals seeking outfit inspiration and wardrobe management

---

## Core Features

### 1. Authentication & User Management
**Status:** MVP Foundation  
**Priority:** P0

#### 1.1 User Sign Up / Log In
- Email/password authentication via Supabase Auth
- Option to continue with Google (optional future)
- JWT token stored in browser
- Persistent session across page refreshes

**Database Schema:**
```
users (auth managed by Supabase)
  - id (UUID, auto)
  - email (string, unique)
  - created_at (timestamp)
```

#### 1.2 User Profile
- Basic profile with name, bio (optional)
- Avatar upload (optional MVP)
- Wardrobe statistics (total items, outfits created, etc.)

**Database Schema:**
```
profiles
  - id (UUID, PK, FK users.id)
  - display_name (string)
  - bio (string)
  - avatar_url (string, "avatars" named storage buckets in supabase that fetches the url and adds in this column)
  - created_at (timestamp)
  - updated_at (timestamp)
```

---

### 2. Wardrobe Management
**Status:** Core Feature  
**Priority:** P0

#### 2.1 Upload Clothing Items
**Flow:**
- Two input options:
  1. **Camera Capture:** Real-time camera feed with snap button
  2. **File Upload:** Drag-and-drop or file picker (JPEG, PNG, WebP)
- Image preview before upload
- User crops/positions clothing (optional but recommended for better visualization)
- Background removal option (toggle via button)

**Key Technical Detail:**
- Images uploaded to Supabase Storage (`wardrobe-items/{user_id}/{item_id}/{filename}`)
- Store original + processed (background-removed) versions
- Use `rembg` library or Cloudinary API for background removal (backend microfunction or external service)

**Database Schema:**
```
wardrobe_items
  - id (UUID, PK, auto)
  - user_id (UUID, FK profiles.id)
  - item_name (string) — e.g., "Black T-Shirt"
  - category (enum) — TOPS, BOTTOMS, OUTERWEAR, SHOES, ACCESSORIES
  - color (string) — e.g., "Black", "Navy Blue"
  - subcategory (string, nullable) — e.g., "T-Shirt", "Jeans", "Sneakers"
  - occasion_tags (array) — e.g., ["casual", "formal", "streetwear"]
  - image_url (string, "wardrobe-bg" storage bucket on supabase) — original uploaded image
  - image_url_bg_removed (string, nullable, "wardrobe-bg-removed" storage bucket on supabase) — background-removed version
  - created_at (timestamp)
  - updated_at (timestamp)
```

#### 2.2 Wardrobe Gallery View
**Design:** Minimalist aesthetic
- Grid layout of all wardrobe items (4-6 cols, responsive)
- Each item card shows:
  - Thumbnail (transparent bg if available)
  - Item name
  - Category tag (color-coded)
  - Quick actions: Edit, Delete, View Details
- Search/filter by:
  - Category (Tops, Bottoms, etc.)
  - Color
  - Occasion tags
- Sort by: Recently Added, Name, Category

**Features:**
- Infinite scroll or pagination (load 20 items at a time)
- "Add Item" button (CTA) redirects to upload screen
- Empty state with onboarding copy

#### 2.3 Item Details / Edit
- View full-res image
- Edit item metadata (name, category, color, tags)
- Delete with confirmation modal
- View outfits this item is used in (future feature)

---

### 3. Outfit Builder & Visualization
**Status:** Core Feature  
**Priority:** P0

#### 3.1 Outfit Builder Screen
**Layout:**
- Left: Human figure (vector illustration, updatable with different body types)
- Center/Right: Layer outfit pieces on figure
- Bottom: Piece selector (drag-to-add or click-to-add)

**Interactions:**
- Drag wardrobe items onto figure sections:
  - TOPS layer (shirt, sweater, jacket)
  - BOTTOMS layer (pants, skirt, shorts)
  - OUTERWEAR layer (coat, blazer)
  - SHOES layer
  - ACCESSORIES layer (hat, bag, jewelry)
- Click to remove pieces
- Reorder layers (bring to front, send back)
- Save outfit with name + description
- Share outfit (optional MVP, generate sharable link)

**Design Details:**
- Modern pixelated aesthetic for this section (blues/greens palette)
- Human figure: SVG or high-quality PNG (consider different body types/genders)
- Transparent backgrounds on clothing items create clean overlay effect
- Hover states for interactivity

**Database Schema:**
```
outfits
  - id (UUID, PK, auto)
  - user_id (UUID, FK users.id)
  - outfit_name (string)
  - description (text, nullable)
  - wardrobe_item_ids (array of UUIDs) — references wardrobe_items
  - created_at (timestamp)
  - updated_at (timestamp)

outfit_snapshots (optional, for sharing)
  - id (UUID, PK, auto)
  - outfit_id (UUID, FK outfits.id)
  - snapshot_image_url (string) — rendered outfit visualization
  - shareable_link (string, unique)
  - created_at (timestamp)
```

#### 3.2 Human Figure Display
- Vector SVG figure (customizable: gender, body type)
- Layered rendering of clothing items on top
- Responsive scaling (works on mobile)
- Option to change figure (different body representation)

---

### 4. AI Outfit Recommendations
**Status:** Core Feature  
**Priority:** P0

#### 4.1 Recommendation Engine Setup
**Claude Integration:**
- Use Anthropic API (Claude 3.5 Sonnet) for outfit suggestions
- Send user's wardrobe as context (item names, colors, categories, occasion tags)
- User provides input: vibe, day/occasion, weather, social context
- Claude suggests outfit combinations + reasoning

**Workflow:**
1. User opens "Get Outfit Help" screen
2. Fill form with:
   - **Vibe:** Dropdown (casual, formal, streetwear, preppy, bohemian, minimalist, etc.)
   - **Day/Occasion:** Dropdown (work, date, casual hangout, gym, party, etc.)
   - **Weather:** Input (sunny, rainy, cold, hot, snowy)
   - **With whom/Context:** Text field (meeting friends, work presentation, date night, etc.)
3. Claude generates 2-3 outfit recommendations
4. Each recommendation shows:
   - Outfit preview (rendered on figure if possible)
   - Explanation (why this works for your vibe/context)
   - Button to "Try This Outfit" (loads into outfit builder)

**API Prompt Template:**
```
You are a fashion stylist. Given the following wardrobe, suggest 2-3 outfit combinations.

USER WARDROBE:
[Item list with colors, categories, occasion tags]

CONTEXT:
Vibe: [user input]
Occasion: [user input]
Weather: [user input]
Social Context: [user input]

For each outfit, return ONLY valid JSON (no markdown, no preamble):
{
  "outfits": [
    {
      "name": "Outfit Name",
      "item_ids": ["id1", "id2", "id3"],
      "reasoning": "Why this works..."
    }
  ]
}

Only include item IDs that exist in the wardrobe. Return 2-3 outfits max.
```

**Database Schema:**
```
ai_recommendations
  - id (UUID, PK, auto)
  - user_id (UUID, FK users.id)
  - vibe (string)
  - occasion (string)
  - weather (string)
  - context (text)
  - recommendations_json (jsonb) — raw Claude response
  - created_at (timestamp)

— optional: track which recommendations user selects (for future ML improvement)
```

#### 4.2 Recommendation Screen UI
- Form section (inputs for vibe, occasion, weather, context)
- Loading state (spinner + "Claude is thinking...")
- Results carousel or cards
- "Try This" button to load outfit into builder
- "Save This Outfit" button to favorite recommendation

---

### 5. File & Image Management
**Status:** Infrastructure  
**Priority:** P0

#### 5.1 Supabase Storage Setup
**Buckets:**
- `wardrobe-items/` — clothing item photos
  - Path: `wardrobe-items/{user_id}/{item_id}/{original_filename}`
  - Public read access (for displaying to user)
  - Soft delete (archive old versions)

- `outfit-snapshots/` — rendered outfit images (optional)
  - Path: `outfit-snapshots/{user_id}/{outfit_id}/{timestamp}.png`
  - Public read access (for sharing)

#### 5.2 Image Processing
- **Background Removal:**
  - Option 1: Cloudinary API (fast, good quality)
  - Option 2: `rembg` Python microservice (self-hosted)
  - Option 3: Client-side `remove-bg-api` (simple but may hit rate limits)
  
- **Image Optimization:**
  - Compress on upload (imagemin)
  - Generate thumbnails (200x200px for gallery)
  - WebP format for modern browsers

- **Camera Upload:**
  - Use `html5-qrcode` or native `getUserMedia` API
  - Compress before upload
  - Auto-rotate based on EXIF data

---

## Page-by-Page Breakdown

### Page 1: Landing / Auth
- Sign up / Log in forms
- Onboarding copy + benefits
- Redirect to Dashboard on auth success

### Page 2: Dashboard / Wardrobe Gallery
- Sidebar navigation (Wardrobe, Outfit Builder, AI Help, Profile)
- Main content: Wardrobe grid
- Header with search/filter
- CTA: "Add New Item"

### Page 3: Upload / Camera Screen
- Two-tab interface: Camera | Upload
- Camera: Live feed + snap button
- Upload: Drag-drop zone + file picker
- Image preview + crop tool (optional)
- Background removal toggle
- Confirm/save buttons
- Metadata form (item name, category, color, tags)

### Page 4: Outfit Builder
- Left: Human figure (SVG, layered)
- Right: Wardrobe selector (filtered to categories)
- Top: Outfit name + description input
- Bottom: Save/Share buttons
- Responsive: Stack on mobile

### Page 5: AI Recommendations
- Form: Vibe, Occasion, Weather, Context
- Results: Carousel of outfit cards
- Each card: Preview, reasoning, "Try This" button
- Save favorite recommendations

### Page 6: User Profile (Optional MVP)
- Display name, bio
- Avatar
- Settings (privacy, notifications)
- Delete account

---

## User Flows

### Flow 1: Onboard New User
1. Sign up → Auth page
2. Verify email (optional)
3. Redirect to dashboard (empty wardrobe)
4. CTA: "Add your first item"
5. Camera/Upload modal
6. Save item
7. Repeat or explore AI recommendations

### Flow 2: Build Outfit from Wardrobe
1. Dashboard → Wardrobe gallery
2. Click item OR navigate to Outfit Builder
3. Select items by category (drag or click)
4. See live preview on figure
5. Save outfit with name
6. View in gallery

### Flow 3: Get AI Recommendation
1. Dashboard → "Get Outfit Help" CTA
2. Fill recommendation form
3. Claude generates suggestions
4. User clicks "Try This Outfit"
5. Loads into outfit builder
6. Save or modify

---

## Technical Specifications

### Frontend Stack
- **Framework:** React 18+ / Next.js 14+
- **State Management:** Zustand or TanStack Query
- **Styling:** Tailwind CSS + custom CSS for pixelated design
- **Image Handling:** next/image, react-dropzone, html5-qrcode
- **HTTP Client:** Axios or fetch
- **Type Safety:** TypeScript

### Backend
- **Auth:** Supabase Auth (PostgreSQL)
- **Database:** Supabase PostgreSQL
- **Storage:** Supabase Storage (S3-compatible)
- **LLM Integration:** Anthropic API (Claude 3.5 Sonnet)
- **Optional Microservices:**
  - Image background removal (Cloudinary or self-hosted rembg)
  - Image optimization/resizing (Sharp.js)

### API Endpoints (Next.js API Routes or external backend)
```
POST   /api/auth/signup
POST   /api/auth/login
POST   /api/auth/logout

POST   /api/wardrobe/items           (upload + metadata)
GET    /api/wardrobe/items           (list with filters)
PATCH  /api/wardrobe/items/:id       (edit)
DELETE /api/wardrobe/items/:id       (soft delete)

POST   /api/outfits                  (create)
GET    /api/outfits                  (list)
PATCH  /api/outfits/:id              (update)
DELETE /api/outfits/:id              (delete)

POST   /api/ai/recommendations       (call Claude, return suggestions)
GET    /api/ai/recommendations/:id   (fetch past recommendation)

POST   /api/images/process           (background removal, resizing)
```

### Environment Variables
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_KEY

ANTHROPIC_API_KEY

CLOUDINARY_API_KEY (if using Cloudinary)
CLOUDINARY_API_SECRET
```

---

## Success Metrics

### Engagement
- % Users add at least 5 wardrobe items (onboarding completion)
- Avg outfits created per user per week
- AI recommendation feature usage rate
- Outfit builder session duration

### Content Quality
- Avg wardrobe items per user (target: 20+)
- Repeat recommendations (users ask multiple times)
- User satisfaction with AI suggestions (optional survey)

### Technical
- Image upload success rate (>98%)
- AI API response time (<3s)
- Page load time (<2s)
- Mobile responsiveness (100% of users)

---

## Roadmap (Post-MVP)

### Phase 2: Social & Sharing
- Share outfits with friends
- Collaborative wardrobe (shared items)
- Outfit inspiration feed (from other users)
- Comments/reactions on outfits

### Phase 3: Advanced Analytics
- Wear frequency tracking (log "wore this outfit")
- Color/style preferences analysis
- AI-powered outfit history
- Capsule wardrobe suggestions

### Phase 4: E-Commerce Integration
- "Shop similar items" links
- Price tracking
- Wishlist (items to buy)

### Phase 5: Personalization
- User style profile (quiz)
- Custom body type figures
- Outfit mood board
- Seasonal wardrobe planning

---

## Known Constraints & Risks

### Constraints
- **Background Removal:** Imperfect; users may need to manually edit images
- **LLM Context:** Large wardrobe (100+ items) → long prompts → slower API calls
- **Image Storage:** Costs scale with user count; optimize compression
- **Mobile Camera:** Different browser support for getUserMedia API

### Risks
- **Claude API Costs:** Scale linearly with recommendations; implement rate limiting
- **Data Privacy:** User images + wardrobe data; ensure GDPR/privacy compliance
- **Fashion Accuracy:** Claude suggestions may miss nuance; user feedback loop is critical

### Mitigation
- Start with smaller prompt context (summarize wardrobe by category)
- Implement recommendation caching
- Add user feedback to improve suggestions
- Clear ToS on data usage

---

## Acceptance Criteria (MVP)

- [ ] Users can sign up, log in, log out
- [ ] Users can upload wardrobe items via camera/file
- [ ] Background removal works on majority of clothing photos
- [ ] Wardrobe gallery displays all items with search/filter
- [ ] Outfit builder renders items on human figure
- [ ] Users can save outfits with metadata
- [ ] AI recommendations return valid outfit suggestions in <5s
- [ ] Mobile-responsive (iOS Safari, Chrome Android)
- [ ] No console errors or unhandled exceptions
- [ ] Images load without CLS (Cumulative Layout Shift)

---

## Questions for Cursor / Implementation

1. **Background Removal:** Use Cloudinary free tier or build rembg microservice?
2. **Human Figure:** Use existing SVG library or custom design?
3. **Image Caching:** Implement Redis for frequently accessed images?
4. **Analytics:** Track outfit builder sessions + recommendation usage?
5. **Rate Limiting:** Free tier or paid Anthropic API from day 1?
6. **Database Indexing:** Optimize queries for large wardrobe (1000+ items)?

---

**Document Version:** 1.0  
**Last Updated:** May 19, 2026  
**Author:** Product Team
