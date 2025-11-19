// MongoDB initialization script
db = db.getSiblingDB('fraud_awareness_db');

// Create user for the application
db.createUser({
  user: 'frauduser',
  pwd: 'fraudpass',
  roles: [
    {
      role: 'readWrite',
      db: 'fraud_awareness_db'
    }
  ]
});

// Create indexes for better performance
db.questionnaire_responses.createIndex({ "uid": 1 }, { unique: true });
db.questionnaire_responses.createIndex({ "token": 1 }, { unique: true });
db.questionnaire_responses.createIndex({ "mobile": 1, "createdAt": -1 });
db.questionnaire_responses.createIndex({ "createdAt": -1, "language": 1 });

print('Database initialized successfully');