# AIESEC in Vavuniya - Initiative Group VP Elections Landing Website

A fast, lightweight, mobile-first single-page landing site designed for the **"AIESEC in Vavuniya - Initiative Group Vice President (VP) Election Applications"** campaign.

Built with clean **HTML5, CSS3, and vanilla JavaScript** (zero frameworks, zero build step, zero dependencies), ready for instant static deployment on Netlify, Vercel, or GitHub Pages.

---

## 🎨 Brand Design & Color Palette

- **Primary Brand Color**: `#037EF3` (AIESEC Blue)
- **Accent Colors**:
  - `#F48924` (AIESEC Orange)
  - `#0CB9C1` (AIESEC Green)
  - `#FFC845` (AIESEC Yellow)
- **Background & Neutrals**: Light grey `#F8FAFC`, clean white `#FFFFFF`, dark navy `#0A2540`
- **Typography**: `Poppins` (headings) and `Inter` (body) loaded via Google Fonts
- **Style**: Friendly, youthful, leadership-oriented, and mobile-optimized

---

## 📂 Project Structure

```text
aiesec_igvp/
├── index.html                  # Main single-page landing page
├── style.css                   # Responsive, mobile-first styling
├── script.js                   # Countdown timer, mobile nav, accordion, embeds
├── README.md                   # Setup, customization & deployment guide
└── assets/
    ├── poster.jpg              # Campaign announcement poster image
    ├── poster.svg              # Scalable vector poster graphic
    ├── application-guide.pdf   # Downloadable candidate booklet
    └── logo.png                # Brand logo & favicon
```

---

## 📑 Page Sections (In Order)

1. **Sticky Navbar**: Brand logo mark "AIESEC in Vavuniya", navigation links (*How to Apply*, *Guide*, *Timeline*, *Countdown*, *FAQ*, *Contact*), and mobile hamburger drawer.
2. **Hero**: Headline *"Lead the Next Chapter of AIESEC in Vavuniya"*, motivational subline, and dual CTA buttons (*Apply Now* and *Download Guide*).
3. **Poster**: Responsive showcase card displaying `assets/poster.jpg` with a direct *Download Poster* button.
4. **How to Apply**: 3 clear steps with modern icons:
   - *Step 1: Read the Application Guide*
   - *Step 2: Fill out the Application Form*
   - *Step 3: Submit before the Deadline*
5. **Downloads & Apply**: Side-by-side cards:
   - *Application Guide*: PDF embed/preview and *Download PDF* button.
   - *Application Form*: *Open Application Form* button (opens in new tab) + optional collapsible on-page Google Form preview.
6. **Timeline**: Clean milestone timeline (Applications Open, Deadline, Candidate Interviews, Results Announcement) with an active pulse indicator.
7. **Countdown Timer**: Real-time countdown to the application deadline configured in Sri Lanka Standard Time (UTC+5:30). Automatically displays *"Applications Are Now Closed"* once the cutoff arrives.
8. **FAQ**: 4 interactive collapsible questions (eligibility, VP role responsibilities, selection process, and contact assistance).
9. **Contact & Footer**: Direct phone/WhatsApp, email, location, social links (Instagram, Facebook, LinkedIn), and copyright text `© 2026 AIESEC in Vavuniya`.

---

## ⚙️ Customization Guide

All key campaign parameters are clearly commented in the code for easy updates:

### 1. Update the Application Form Link & Deadline (in `script.js`)

Open `script.js` and locate the `CONFIG` object at the very top:

```javascript
const CONFIG = {
  // 1. Paste your real Google Form or application link:
  applicationFormUrl: "https://forms.google.com/your-real-form-id",

  // 2. (Optional) Paste your Google Form embed URL:
  googleFormEmbedUrl: "https://docs.google.com/forms/d/e/.../viewform?embedded=true",

  // 3. Application deadline in Sri Lanka time (UTC+5:30):
  // Format: YYYY-MM-DDTHH:mm:ss+05:30
  deadlineDate: "2026-12-10T23:59:59+05:30",

  // 4. Human-readable text label for the deadline:
  deadlineLabel: "10 December 2026 at 23:59 (SLST / UTC+5:30)",

  // 5. Contact phone & email:
  contactEmail: "aiesec.vavuniya@aiesec.net",
  contactPhone: "+94771234567",
  contactPhoneDisplay: "+94 77 123 4567",

  // 6. Social links:
  socialLinks: {
    instagram: "https://instagram.com/aiesecinvavuniya",
    facebook: "https://facebook.com/aiesecinvavuniya",
    linkedin: "https://linkedin.com/company/aiesec-in-vavuniya"
  }
};
```

> **Note:** Changing `applicationFormUrl` in `script.js` automatically updates all *"Apply Now"* buttons across the entire website!

### 2. Replace Poster, PDF, and Logo (in `assets/`)

Simply overwrite the files inside the `/assets` folder:
- **`assets/poster.jpg`**: Replace with your final poster image (JPEG or PNG, recommended resolution 1080x1350px or 1200x1600px).
- **`assets/application-guide.pdf`**: Replace with your final candidate booklet PDF.
- **`assets/logo.png`**: Replace with your official transparent AIESEC in Vavuniya logo PNG.

### 3. Update WhatsApp / Social Share Preview (in `index.html`)

Open `index.html` lines 15–28 and update the `og:url` with your live website address once deployed:

```html
<meta property="og:url" content="https://your-site.netlify.app/" />
```

---

## 🚀 Free Deployment Instructions

### Method 1: Netlify Drop (Fastest — 30 Seconds, No Terminal Needed)

1. Go to [app.netlify.com/drop](https://app.netlify.com/drop) (or sign in to Netlify).
2. Drag and drop the **entire `aiesec_igvp` folder** onto the webpage.
3. Netlify will instantly upload and publish your site with a live URL (e.g., `https://random-name.netlify.app`).
4. In your Netlify dashboard:
   - Go to **Site Configuration** &rarr; **Change Site Name**.
   - Set it to something clean like `aiesec-vavuniya-igvp` (your new link will be `https://aiesec-vavuniya-igvp.netlify.app`).

### Method 2: GitHub Pages (Free Permanent Hosting)

1. Initialize git and push to a new GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "feat: AIESEC in Vavuniya IGVP landing website"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<REPO_NAME>.git
   git push -u origin main
   ```
2. On GitHub, go to your repository **Settings** &rarr; **Pages**.
3. Under **Branch**, select `main` and `/ (root)`, then click **Save**.
4. Your site will be published at `https://<YOUR_USERNAME>.github.io/<REPO_NAME>/`.

### Method 3: Vercel

1. Install Vercel CLI (`npm i -g vercel`) or go to [vercel.com](https://vercel.com).
2. Click **Add New Project** &rarr; import your GitHub repo or run `vercel` in this directory.
3. Click **Deploy**. Done!

---

## 📱 Mobile & WhatsApp Sharing Features

- **Touch targets & responsive cards**: All buttons and interactive accordions are sized $\ge 48\text{px}$ for easy finger taps on small phone screens.
- **WhatsApp link previews**: Standard Open Graph (`og:image`, `og:title`, `og:description`) and Twitter cards are embedded so when shared via WhatsApp, Telegram, or Instagram DM, an attractive election banner preview card appears.
- **Fast load times**: Minimal asset footprint with zero heavy JS libraries, ensuring fast loading even on slower mobile 3G/4G connections.
- **Timezone accuracy**: The countdown calculation explicitly locks to Sri Lanka Standard Time (`+05:30`), guaranteeing uniform countdown times for all candidates regardless of their local browser timezone.
