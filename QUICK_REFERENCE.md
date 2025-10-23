# 🚀 Quick Reference Guide

## 📁 Project Structure

```
frontend/
├── src/
│   ├── pages/
│   │   ├── Home.jsx              ✨ Enhanced landing page
│   │   ├── Features.jsx          📋 Feature showcase
│   │   ├── Pricing.jsx           💰 NEW - Pricing plans
│   │   ├── HowItWorks.jsx        🔄 NEW - Process guide
│   │   ├── Support.jsx           💬 Help & FAQ
│   │   ├── Login.jsx             🔐 Sign in
│   │   ├── Register.jsx          📝 Sign up
│   │   ├── Dashboard.jsx         📊 User dashboard
│   │   ├── MeetingRoom.jsx       🎥 Meeting interface
│   │   ├── Transcripts.jsx       📄 Transcripts list
│   │   ├── TranscriptDetail.jsx  📝 Transcript view
│   │   ├── Settings.jsx          ⚙️ User settings
│   │   └── Integrations.jsx      🔌 Integrations
│   ├── components/
│   │   ├── Navbar.jsx            🧭 Navigation
│   │   ├── Footer.jsx            📍 Footer
│   │   └── Layout.jsx            📐 App layout
│   └── styles/
│       └── index.css             🎨 Global styles
```

---

## 🌐 Routes

### Public Routes
| Path | Component | Description |
|------|-----------|-------------|
| `/` | Home | Landing page with all features |
| `/features` | Features | Detailed feature showcase |
| `/pricing` | Pricing | Pricing plans & comparison |
| `/how-it-works` | HowItWorks | Step-by-step process |
| `/support` | Support | Help center & FAQ |
| `/login` | Login | User sign in |
| `/register` | Register | User sign up |

### Protected Routes (under `/app`)
| Path | Component | Description |
|------|-----------|-------------|
| `/app` | Dashboard | User dashboard |
| `/app/meeting/:id` | MeetingRoom | Live meeting interface |
| `/app/transcripts` | Transcripts | All transcripts |
| `/app/transcript/:id` | TranscriptDetail | Single transcript |
| `/app/settings` | Settings | User settings |
| `/app/integrations` | Integrations | Connected apps |

---

## 🎨 Key Features

### Home Page
- ✅ Animated hero section
- ✅ Animated counter stats
- ✅ Company logos
- ✅ Use cases section
- ✅ Feature cards with hover
- ✅ Testimonials
- ✅ Video demo modal
- ✅ Floating CTA button
- ✅ Exit-intent popup

### Pricing Page
- ✅ Monthly/Annual toggle
- ✅ 3 pricing tiers
- ✅ Feature comparison
- ✅ "Most Popular" badge
- ✅ FAQ section

### How It Works
- ✅ 4-step process
- ✅ Visual illustrations
- ✅ Integration showcase
- ✅ Alternating layout

---

## 🚀 Quick Commands

```bash
# Install dependencies
cd frontend
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🎯 Interactive Elements

### Animated Counters
```javascript
// Triggers when scrolled into view
10K+ Active Users
1M+ Meetings Transcribed
99.9% Uptime
4.9/5 User Rating
```

### Floating CTA
- Appears after scrolling 800px
- Sticky to bottom-right
- Links to `/register`

### Exit Intent Popup
- Triggers when mouse leaves viewport
- Shows special offer (20% off)
- One-time display

### Video Modal
- Click "Watch Demo" button
- Fullscreen modal
- Placeholder for video embed

---

## 🎨 Color Palette

```css
/* Primary Colors */
Indigo: #6366f1
Purple: #8b5cf6
Pink: #ec4899

/* Gradients */
from-indigo-600 to-purple-600
from-purple-600 to-pink-600
from-blue-500 to-cyan-500

/* Backgrounds */
from-slate-50 via-blue-50 to-indigo-50
```

---

## 📱 Responsive Breakpoints

```css
sm: 640px   /* Mobile landscape */
md: 768px   /* Tablet */
lg: 1024px  /* Desktop */
xl: 1280px  /* Large desktop */
2xl: 1536px /* Extra large */
```

---

## ✨ Animations

### Framer Motion
```javascript
// Fade in
initial={{ opacity: 0 }}
animate={{ opacity: 1 }}

// Slide up
initial={{ opacity: 0, y: 30 }}
animate={{ opacity: 1, y: 0 }}

// Scale in
initial={{ scale: 0.9 }}
animate={{ scale: 1 }}

// Hover
whileHover={{ y: -10, scale: 1.05 }}
```

### CSS Animations
- `fade-in` - Fade in effect
- `slide-in` - Slide up effect
- `scale-in` - Scale in effect
- `animate-pulse-slow` - Slow pulse

---

## 🔧 Configuration Files

### tailwind.config.js
```javascript
// Extended colors, animations, keyframes
theme: {
  extend: {
    colors: { primary, secondary },
    animation: { fade-in, slide-up, scale-in },
    keyframes: { fadeIn, slideUp, scaleIn }
  }
}
```

### App.jsx
```javascript
// Route configuration
// Toast notifications
// Query client setup
```

---

## 📊 Components Props

### Navbar
- No props
- Auto-detects current route
- Mobile responsive

### Footer
- No props
- Static content
- Social links

### Layout
- Wraps protected routes
- Includes sidebar navigation
- User profile display

---

## 🎯 Conversion Elements

### CTAs
1. Hero section (2 buttons)
2. Features section
3. Pricing cards
4. How it works
5. Support page
6. Floating button
7. Exit popup

### Trust Signals
- Company logos
- User statistics
- Testimonials
- Security badges
- Ratings

---

## 🔐 Authentication Flow

```
1. User visits /
2. Clicks "Try Free" or "Sign In"
3. Redirects to /register or /login
4. After auth, redirects to /app
5. Protected routes accessible
```

---

## 📈 Analytics Ready

Track these events:
- Page views
- CTA clicks
- Video plays
- Exit popup shows
- Form submissions
- Pricing plan views
- Feature interactions

---

## 🎨 Design Tokens

### Spacing
```css
xs: 0.5rem  (8px)
sm: 1rem    (16px)
md: 1.5rem  (24px)
lg: 2rem    (32px)
xl: 3rem    (48px)
```

### Border Radius
```css
sm: 0.25rem
md: 0.5rem
lg: 1rem
xl: 1.5rem
2xl: 2rem
3xl: 3rem
```

### Shadows
```css
sm: shadow-sm
md: shadow-md
lg: shadow-lg
xl: shadow-xl
2xl: shadow-2xl
```

---

## 🚀 Performance Tips

1. **Images**: Use WebP format
2. **Fonts**: Preload critical fonts
3. **Code**: Lazy load routes
4. **Assets**: Optimize bundle size
5. **Cache**: Implement service worker

---

## 📱 Mobile Optimization

- Touch-friendly buttons (min 44px)
- Readable text (min 16px)
- Proper spacing
- Swipeable elements
- Fast animations
- Optimized images

---

## ✅ Testing Checklist

- [ ] All routes work
- [ ] Forms validate
- [ ] Animations smooth
- [ ] Mobile responsive
- [ ] CTAs clickable
- [ ] Video modal works
- [ ] Exit popup triggers
- [ ] Floating CTA appears
- [ ] Counters animate
- [ ] Hover effects work

---

## 🎯 SEO Checklist

- [ ] Meta titles
- [ ] Meta descriptions
- [ ] Open Graph tags
- [ ] Twitter cards
- [ ] Structured data
- [ ] Sitemap
- [ ] Robots.txt
- [ ] Alt text on images

---

## 📞 Support

**Documentation**: See FRONTEND_COMPLETE.md
**Issues**: Check Code Issues Panel
**Updates**: See FRONTEND_IMPROVEMENTS.md

---

**Quick Start**: `npm run dev`
**Build**: `npm run build`
**Deploy**: Follow DEPLOYMENT.md

---

*Everything you need to know in one place!* 🚀
