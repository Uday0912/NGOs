# ML Fraud Detection Service

AI/ML service for detecting fraudulent patterns in NGO donations and transactions.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Create `.env` file:
```
PORT=5001
MONGODB_URI=mongodb://localhost:27017/ngo-donation-platform
```

3. Run the service:
```bash
python app.py
```

## API Endpoints

- `POST /api/detect-fraud` - Detect fraud in transactions
- `POST /api/train-model` - Retrain the fraud detection model
- `GET /api/health` - Health check

## ML Models Used

- **Isolation Forest**: Anomaly detection
- **Feature Engineering**: Transaction patterns, usage ratios, transparency scores

