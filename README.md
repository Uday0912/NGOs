# 🟢 Smart Donation Platform for NGOs

A transparent and secure web application that enables donors to track how their donations are utilized in real-time. Built with MERN stack and AI/ML for fraud detection.

## ✨ Features

- **Role-Based Access**: Donor, NGO, and Admin dashboards
- **Real-Time Tracking**: Donors can track fund usage in real-time
- **Impact Reporting**: Auto-generated charts and PDF reports
- **AI Fraud Detection**: ML-powered anomaly detection using Isolation Forest
- **NGO Verification**: Admin-controlled verification system
- **Campaign Management**: NGOs can create and manage fundraising campaigns
- **Transparency Score**: Metrics to measure NGO transparency
- **Modern UI/UX**: Beautiful gradient designs, animations, and responsive layouts

## 🛠️ Technology Stack

### Frontend
- React.js
- Vite
- Tailwind CSS (with custom design system)
- Chart.js
- React Router
- Axios

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Multer (file uploads)
- Nodemailer (notifications)
- PDFKit (report generation)

### AI/ML Service
- Python
- Flask
- Scikit-learn (Isolation Forest)
- Pandas & NumPy
- MongoDB

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- Python (v3.8 or higher)
- npm or yarn


### Quick Installation

```bash
# 1. Backend
cd server
npm install

# 2. ML Service
cd ../ml-service
pip install -r requirements.txt

# 3. Frontend
cd ../client
npm install
```

### Running the Application

Open **3 separate terminal windows**:

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - ML Service:**
```bash
cd ml-service
python app.py
```

**Terminal 3 - Frontend:**
```bash
cd client
npm run dev
```

**Access:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- ML Service: http://localhost:5001

### Add Test Data (Highly Recommended!)

```bash
cd server
node scripts/seedData.js
```

This creates sample NGOs, campaigns, donations, and users for testing.

**Default Login Credentials:**
- Admin: `admin@example.com` / `admin123`
- Donor: `donor@example.com` / `donor123`


## 🎨 UI/UX Features

- **Modern Design**: Gradient backgrounds, smooth animations, glassmorphism effects
- **Responsive**: Works perfectly on desktop, tablet, and mobile
- **Empty States**: Beautiful, helpful empty state designs with clear CTAs
- **Loading States**: Skeleton loaders for better UX
- **Smooth Animations**: Hover effects, transitions, and micro-interactions
- **Color System**: Consistent gradient-based color palette
- **Typography**: Clear hierarchy and readable fonts

## 📱 Usage

### For Donors

1. Register/Login as a donor
2. Browse active campaigns
3. Make donations
4. Track fund usage in real-time
5. View impact reports and download PDFs

### For NGOs

1. Register with NGO details and documents
2. Wait for admin verification
3. Create fundraising campaigns
4. Update fund usage with proof (bills, photos)
5. Monitor transparency score and impact metrics

### For Admins

1. Login as admin
2. Verify pending NGOs
3. Monitor fraud alerts from ML service
4. Review and manage transactions
5. View system-wide analytics

## 🤖 AI/ML Fraud Detection

The ML service uses Isolation Forest algorithm to detect:

- Abnormally high withdrawals
- Sudden fund usage spikes
- Low impact but high fund usage patterns
- Suspicious transaction patterns

Risk scores (0-100) are assigned to NGOs, and alerts are generated for admin review.

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Campaigns
- `GET /api/campaigns` - Get all campaigns
- `GET /api/campaigns/:id` - Get single campaign
- `POST /api/campaigns` - Create campaign (NGO only)
- `PUT /api/campaigns/:id` - Update campaign (NGO only)

### Donations
- `POST /api/donations` - Create donation
- `GET /api/donations/my-donations` - Get my donations
- `GET /api/donations/:id/tracking` - Track donation usage

### Reports
- `GET /api/reports/donor/:donationId` - Get donor impact report
- `GET /api/reports/campaign/:campaignId` - Get campaign analytics
- `GET /api/reports/pdf/:donationId` - Generate PDF report

### Admin
- `GET /api/admin/dashboard` - Admin dashboard
- `GET /api/admin/pending-ngos` - Get pending NGOs
- `PUT /api/admin/verify-ngo/:id` - Verify/reject NGO
- `GET /api/admin/fraud-alerts` - Get fraud alerts

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based authorization
- File upload validation
- CORS configuration


