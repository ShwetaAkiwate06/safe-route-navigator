# Smart Travel, Safe Journey 🚦

A safety-first navigation and tourism platform that helps travelers choose the **safest routes, areas, and stays**, not just the fastest ones.

---

## 🧠 Problem
- Existing map apps optimize for speed, not safety
- Safety information is scattered and outdated
- Women and solo travelers lack real-time safety awareness

---

## 💡 Solution
Smart Travel, Safe Journey provides:
- 🛣️ Safety-first route suggestions
- 📊 Locality safety scores
- 🏨 Hotel safety ratings (women-centric)
- 🚨 One-tap SOS & emergency assistance
- 👥 Anonymous community reporting
- 🗺️ Offline safety maps

All in one unified platform.

---

## 🔍 How Safety Score Works
Each route is broken into points and evaluated using:

1. **Crime Reports**
   - Checks proximity to reported unsafe incidents
2. **Route Length**
   - Longer routes add slight risk
3. **Live Environment Data (OpenStreetMap)**
   - Unlit roads → higher risk  
   - Isolated/industrial areas → higher risk  
   - Police stations nearby → safety boost  
   - CCTV nearby → safety boost  

Final output: **Safety Score (0–100)**  
🟢 Safe | 🟡 Moderate | 🔴 Risky

---

## 🏗️ Tech Stack

**Frontend**
- React.js / Next.js
- Tailwind CSS
- MapTiller

**Backend**
- Node.js
- Express.js
- MongoDB
- Firebase Auth

**Safety Engine**
- Custom scoring logic
- OpenStreetMap (Overpass API)

## 💼 Business Model
- Freemium app for users
- Premium safety features
- Hotel safety badges (B2B)
- Safety Score API for platforms

---

## 🚀 Setup Instructions

```bash
# Backend
cd backend
npm install
npm start

# Frontend
cd frontend
npm install
npm run dev
