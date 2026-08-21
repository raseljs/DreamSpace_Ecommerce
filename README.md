# Dream Space IT — Full Stack Gadget E-commerce

A complete e-commerce starter built with separate **Next.js frontend** and **Node.js/Express backend**, using **MongoDB** for data.

## Final business information
- Brand: Dream Space IT
- Phone: 01863840408
- WhatsApp: 01863840408
- Email: dreamspaceit.official@gmail.com
- Address: Rupganj, Narayanganj
- Facebook: https://facebook.com/dreamspaceit
- Delivery: Inside Dhaka ৳100, Outside Dhaka ৳150
- Payments: bKash, Nagad (numbers are editable from Admin → Website Settings)

## Project folders
- `frontend/` — Next.js customer store + admin UI
- `backend/` — Express API + MongoDB + Cloudinary-ready uploads

## Quick start

### 1) Backend
```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

Default local API: `http://localhost:5000/api`

### 2) Frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

## 📸 Project Screenshots

### Frontend
![Frontend](./demo/frontend.png)

### Admin Dashboard
![Admin Dashboard](./demo/admin.png)

Open `http://localhost:3000`

### Default admin after seed
- Email: `admin@dreamspaceit.com`
- Password: `Admin@12345`

Change these values in `backend/.env` before running seed on production.

## Vercel deployment

### Backend
Create a new Vercel project with **Root Directory = `backend`**. Add all variables from `.env.example`, especially `MONGODB_URI`, `JWT_SECRET`, and `FRONTEND_URL`. The project includes `api/index.js` and `vercel.json` for Express on Vercel.

### Frontend
Create a second Vercel project with **Root Directory = `frontend`**. Set:

```env
NEXT_PUBLIC_API_URL=https://YOUR-BACKEND.vercel.app/api
```

Then deploy.

## Important production notes
- Use MongoDB Atlas, not local MongoDB, on Vercel.
- Configure Cloudinary variables if you want direct image upload from Admin.
- Change default admin credentials.
- Add your real bKash/Nagad receiving numbers from Admin → Website Settings.
