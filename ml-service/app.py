from flask import Flask, request, jsonify
from flask_cors import CORS
from sklearn.ensemble import IsolationForest, RandomForestClassifier
import pandas as pd
import numpy as np
import pickle
import os
from dotenv import load_dotenv
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime, timedelta
import warnings
warnings.filterwarnings('ignore')

load_dotenv()

app = Flask(__name__)
CORS(app)

# MongoDB connection
MONGO_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017/ngo-donation-platform')
client = MongoClient(MONGO_URI)
db = client['ngo-donation-platform']

# Load or create fraud detection model
MODEL_FILE = 'models/fraud_detection_model.pkl'

def load_or_create_model():
    if os.path.exists(MODEL_FILE):
        with open(MODEL_FILE, 'rb') as f:
            return pickle.load(f)
    else:
        # Create new Isolation Forest model
        model = IsolationForest(contamination=0.1, random_state=42)
        return model

fraud_model = load_or_create_model()

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'service': 'ML Fraud Detection'})

@app.route('/api/detect-fraud', methods=['POST'])
def detect_fraud():
    try:
        data = request.json
        ngo_id = data.get('ngoId')
        amount = float(data.get('amount', 0))
        transaction_type = data.get('type', 'transaction')

        # Fetch NGO data
        ngo_id_obj = ObjectId(ngo_id) if isinstance(ngo_id, str) else ngo_id
        ngo = db.ngos.find_one({'_id': ngo_id_obj})
        if not ngo:
            return jsonify({'error': 'NGO not found'}), 404

        # Fetch transaction history
        transactions = list(db.transactions.find({'ngo': ngo_id_obj}))
        donations = list(db.donations.find({'ngo': ngo_id_obj}))

        # Prepare features for ML model
        features = extract_features(ngo, transactions, donations, amount)
        
        # Predict anomaly
        anomaly_score = fraud_model.decision_function([features])[0]
        is_anomaly = fraud_model.predict([features])[0] == -1

        # Calculate risk score (0-100)
        risk_score = calculate_risk_score(ngo, transactions, donations, amount, anomaly_score, is_anomaly)

        # Determine alert type and description
        alert_info = determine_alert(ngo, transactions, donations, amount, anomaly_score, is_anomaly)

        # If risk is high, create fraud alert
        if risk_score >= 60 or is_anomaly:
            fraud_alert = {
                'ngo': ngo_id_obj,
                'riskScore': int(risk_score),
                'alertType': alert_info['type'],
                'description': alert_info['description'],
                'mlModel': 'isolation_forest',
                'status': 'pending',
                'createdAt': datetime.utcnow()
            }
            db.fraudalerts.insert_one(fraud_alert)

            # Update NGO risk score
            db.ngos.update_one(
                {'_id': ngo['_id']},
                {'$set': {'riskScore': max(ngo.get('riskScore', 0), int(risk_score))}}
            )

            return jsonify({
                'fraud_detected': True,
                'risk_score': int(risk_score),
                'alert_type': alert_info['type'],
                'description': alert_info['description'],
                'anomaly_score': float(anomaly_score)
            })

        return jsonify({
            'fraud_detected': False,
            'risk_score': int(risk_score),
            'anomaly_score': float(anomaly_score)
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

def extract_features(ngo, transactions, donations, current_amount):
    """Extract features for ML model"""
    total_transactions = len(transactions)
    total_donations = len(donations)
    
    # Amount statistics
    transaction_amounts = [t.get('amount', 0) for t in transactions]
    avg_transaction = np.mean(transaction_amounts) if transaction_amounts else 0
    std_transaction = np.std(transaction_amounts) if transaction_amounts else 0
    
    donation_amounts = [d.get('amount', 0) for d in donations]
    total_received = sum(donation_amounts)
    total_used = ngo.get('totalFundsUsed', 0)
    
    # Usage ratio
    usage_ratio = total_used / total_received if total_received > 0 else 0
    
    # Transparency score
    transparency = ngo.get('transparencyScore', 0)
    
    # Recent activity (last 30 days)
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    recent_transactions = []
    for t in transactions:
        created_at = t.get('createdAt')
        if isinstance(created_at, datetime):
            if created_at > thirty_days_ago:
                recent_transactions.append(t)
        elif isinstance(created_at, dict) and '$date' in created_at:
            try:
                date_str = created_at['$date']
                if isinstance(date_str, str):
                    txn_date = datetime.fromisoformat(date_str.replace('Z', '+00:00'))
                else:
                    txn_date = datetime.fromtimestamp(date_str / 1000)
                if txn_date > thirty_days_ago:
                    recent_transactions.append(t)
            except:
                pass
    
    recent_amount = sum([t.get('amount', 0) for t in recent_transactions])
    
    # Feature vector
    features = [
        current_amount,
        avg_transaction,
        std_transaction,
        total_transactions,
        usage_ratio,
        transparency / 100,
        recent_amount / total_received if total_received > 0 else 0,
        current_amount / avg_transaction if avg_transaction > 0 else 0,
        len(recent_transactions),
        ngo.get('riskScore', 0) / 100
    ]
    
    # Pad or truncate to ensure consistent feature size
    expected_size = 10
    if len(features) < expected_size:
        features.extend([0] * (expected_size - len(features)))
    elif len(features) > expected_size:
        features = features[:expected_size]
    
    return features

def calculate_risk_score(ngo, transactions, donations, current_amount, anomaly_score, is_anomaly):
    """Calculate risk score based on multiple factors"""
    risk = 0
    
    # Anomaly detection contributes to risk
    if is_anomaly:
        risk += 40
    
    # Amount-based risk
    transaction_amounts = [t.get('amount', 0) for t in transactions]
    if transaction_amounts:
        avg_amount = np.mean(transaction_amounts)
        if current_amount > avg_amount * 3:
            risk += 25
        elif current_amount > avg_amount * 2:
            risk += 15
    
    # Usage ratio risk
    donation_amounts = [d.get('amount', 0) for d in donations]
    total_received = sum(donation_amounts)
    total_used = ngo.get('totalFundsUsed', 0)
    usage_ratio = total_used / total_received if total_received > 0 else 0
    
    if usage_ratio > 0.9:
        risk += 20
    elif usage_ratio > 0.7:
        risk += 10
    
    # Low transparency risk
    transparency = ngo.get('transparencyScore', 0)
    if transparency < 30:
        risk += 15
    elif transparency < 50:
        risk += 10
    
    # High existing risk score
    existing_risk = ngo.get('riskScore', 0)
    risk += existing_risk * 0.3
    
    # Spike detection
    if len(transactions) >= 3:
        recent_amounts = [t.get('amount', 0) for t in transactions[-5:]]
        if len(recent_amounts) >= 3:
            recent_avg = np.mean(recent_amounts)
            if current_amount > recent_avg * 2:
                risk += 20
    
    return min(100, max(0, risk))

def determine_alert(ngo, transactions, donations, current_amount, anomaly_score, is_anomaly):
    """Determine alert type and description"""
    transaction_amounts = [t.get('amount', 0) for t in transactions]
    
    if transaction_amounts:
        avg_amount = np.mean(transaction_amounts)
        if current_amount > avg_amount * 3:
            return {
                'type': 'high_withdrawal',
                'description': f'Abnormally high withdrawal detected: ₹{current_amount} (Average: ₹{avg_amount:.2f})'
            }
    
    # Check for spike
    if len(transactions) >= 3:
        recent_amounts = [t.get('amount', 0) for t in transactions[-5:]]
        if len(recent_amounts) >= 3:
            recent_avg = np.mean(recent_amounts)
            if current_amount > recent_avg * 2:
                return {
                    'type': 'spike_usage',
                    'description': f'Sudden fund usage spike: ₹{current_amount} (Recent average: ₹{recent_avg:.2f})'
                }
    
    # Check usage vs impact
    donation_amounts = [d.get('amount', 0) for d in donations]
    total_received = sum(donation_amounts)
    total_used = ngo.get('totalFundsUsed', 0)
    
    if total_received > 0:
        usage_ratio = total_used / total_received
        if usage_ratio > 0.8 and ngo.get('transparencyScore', 0) < 40:
            return {
                'type': 'low_impact',
                'description': f'High fund usage ({usage_ratio*100:.1f}%) but low transparency score ({ngo.get("transparencyScore", 0)})'
            }
    
    # General anomaly
    if is_anomaly:
        return {
            'type': 'pattern_anomaly',
            'description': f'Suspicious transaction pattern detected (Anomaly score: {anomaly_score:.2f})'
        }
    
    return {
        'type': 'suspicious_transaction',
        'description': 'Transaction flagged by ML model for review'
    }

@app.route('/api/train-model', methods=['POST'])
def train_model():
    """Retrain the fraud detection model with latest data"""
    try:
        # Fetch all transactions and NGOs
        transactions = list(db.transactions.find())
        ngos = list(db.ngos.find())
        
        # Prepare training data
        X = []
        y = []
        
        for ngo in ngos:
            ngo_transactions = [t for t in transactions if str(t.get('ngo')) == str(ngo['_id'])]
            ngo_donations = list(db.donations.find({'ngo': {'$oid': str(ngo['_id'])}}))
            
            # For training, use transaction amounts or create synthetic data
            if len(ngo_transactions) > 0:
                for txn in ngo_transactions[:10]:  # Limit per NGO for training
                    features = extract_features(ngo, ngo_transactions, ngo_donations, txn.get('amount', 0))
                    X.append(features)
                    
                    # Label: 1 if NGO has high risk, 0 otherwise
                    label = 1 if ngo.get('riskScore', 0) > 50 else 0
                    y.append(label)
        
        if len(X) < 10:
            return jsonify({'error': 'Insufficient data for training'}), 400
        
        # Train model
        global fraud_model
        fraud_model = IsolationForest(contamination=0.1, random_state=42)
        fraud_model.fit(X)
        
        # Save model
        os.makedirs('models', exist_ok=True)
        with open(MODEL_FILE, 'wb') as f:
            pickle.dump(fraud_model, f)
        
        return jsonify({
            'success': True,
            'message': f'Model trained on {len(X)} samples',
            'samples': len(X)
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Ensure models directory exists
    os.makedirs('models', exist_ok=True)
    
    port = int(os.getenv('PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=True)

