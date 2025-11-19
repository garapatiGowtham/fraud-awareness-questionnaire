# Bank Fraud Awareness Questionnaire

A bilingual (Telugu/English) web application that assesses users' awareness level about bank fraud prevention techniques. The application provides an interactive questionnaire with text-to-speech functionality and generates a personalized risk assessment.

## 🌟 Features

- **Bilingual Support**: Full support for Telugu and English languages
- **Text-to-Speech**: Questions are read aloud in the selected language
- **Interactive Questionnaire**: 12 comprehensive questions about fraud prevention
- **Risk Assessment**: Scientific scoring algorithm with personalized recommendations
- **Secure Sessions**: UUID-based session management with unique tokens
- **Mobile Responsive**: Optimized for all device sizes
- **Accessibility**: WCAG compliant with screen reader support

## 🏗️ Architecture

### Frontend (React + Vite)

- **React 18** with functional components and hooks
- **Custom TTS Hook** for bilingual text-to-speech
- **Responsive Design** with CSS Grid and Flexbox
- **API Integration** with Axios and error handling

### Backend (Node.js + Express)

- **Express.js** REST API with comprehensive endpoints
- **MongoDB** with Mongoose for data persistence
- **JWT-based** session management
- **Rate limiting** and security middleware
- **Comprehensive scoring** algorithm

### Database (MongoDB)

- **Optimized schema** for questionnaire responses
- **Indexed queries** for performance
- **Data validation** and integrity constraints

## 📋 Prerequisites

- Node.js 16+ and npm
- MongoDB 5.0+
- Modern web browser with Web Speech API support

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Financial_Scam_Detection
```

### 2. Environment Setup

Create `.env` file in the backend directory:

```env
MONGODB_URI=mongodb://localhost:27017/fraud_awareness_db
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here
QUESTIONS_VERSION=v1.0
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
CORS_ORIGIN=http://localhost:3000
```

### 3. Backend Setup

```bash
cd backend
npm install
npm run dev
```

### 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 5. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/health

## 🐳 Docker Deployment

### Quick Start with Docker Compose

```bash
docker-compose up -d
```

This will start:

- MongoDB database on port 27017
- Backend API on port 5000
- Frontend application on port 3000

### Individual Container Build

```bash
# Backend
cd backend
docker build -t fraud-awareness-backend .

# Frontend
cd frontend
docker build -t fraud-awareness-frontend .
```

## 📊 API Documentation

### Endpoints

#### 1. Create Session

```http
POST /api/session
Content-Type: application/json

{
  "name": "రామ్",
  "mobile": "9876543210",
  "language": "telugu"
}
```

#### 2. Get Questions

```http
GET /api/questions?lang=telugu&format=simple
```

#### 3. Submit Answers

```http
POST /api/submit
Content-Type: application/json

{
  "uid": "uuid-v4",
  "token": "AB12CD34",
  "language": "telugu",
  "questionsVersion": "v1.0",
  "answers": [...]
}
```

#### 4. Get Results

```http
GET /api/result/result/{uid}?lang=telugu&includeAnswers=false
```

## 🧮 Scoring Algorithm

The risk assessment uses a weighted scoring system:

1. **Answer Mapping**:

   - "Yes" / "అవును" → 1.0
   - "No" / "కాదు" → 0.0
   - "Don't Know" / "తెలియదు" → 0.5

2. **Score Calculation**:

   - `ScoreSum = Σ(weight × answer_value)`
   - `RiskPercent = (ScoreSum / MaxPossible) × 100`

3. **Risk Levels**:
   - 0-33.0%: Low Risk (తక్కువ)
   - 33.01-66.0%: Medium Risk (మధ్యస్థ)
   - 66.01-100%: High Risk (ఉన్నత)

## 🌐 Internationalization

### Telugu Language Support

- **Font**: Noto Sans Telugu for proper rendering
- **Text Direction**: Left-to-right with proper spacing
- **TTS**: Native Telugu voice synthesis with `te-IN` locale
- **Cultural Adaptation**: Localized UI elements and messaging

### Adding New Languages

1. Update `questions_v1.json` with new language text
2. Add language configuration to TTS hook
3. Update component text mappings
4. Test voice synthesis compatibility

## 📱 Browser Compatibility

### Text-to-Speech Support

- **Chrome/Edge**: Full support with high-quality voices
- **Firefox**: Basic support with limited voice options
- **Safari**: Native support with system voices
- **Mobile**: Platform-dependent voice availability

### Fallbacks

- Visual-only mode for browsers without TTS
- Manual audio controls for accessibility
- Progressive enhancement approach

## 🔒 Security Features

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Input Validation**: Joi schema validation for all inputs
- **CORS Protection**: Configurable origin restrictions
- **Helmet.js**: Security headers and protections
- **MongoDB Injection**: Parameterized queries with Mongoose
- **Session Security**: Cryptographically secure token generation

## 📈 Performance Optimizations

### Frontend

- **Code Splitting**: Dynamic imports for components
- **Asset Optimization**: Compressed images and fonts
- **Caching**: LocalStorage for language preferences
- **Lazy Loading**: Progressive content loading

### Backend

- **Database Indexes**: Optimized query performance
- **Connection Pooling**: Efficient MongoDB connections
- **Response Compression**: Gzip compression middleware
- **Caching**: In-memory question data caching

## 🧪 Testing

### Backend Testing

```bash
cd backend
npm test
```

### Frontend Testing

```bash
cd frontend
npm test
```

### End-to-End Testing

```bash
npm run test:e2e
```

## 📋 Environment Variables

### Backend (.env)

```env
MONGODB_URI=mongodb://localhost:27017/fraud_awareness_db
PORT=5000
NODE_ENV=development
JWT_SECRET=your_secret_key
QUESTIONS_VERSION=v1.0
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:5000
```

## 🚀 Production Deployment

### 1. Backend Deployment

```bash
# Build and optimize
cd backend
npm ci --production
npm start

# Or with Docker
docker build -t fraud-backend .
docker run -p 5000:5000 fraud-backend
```

### 2. Frontend Deployment

```bash
# Build for production
cd frontend
npm run build

# Serve static files
npm install -g serve
serve -s dist -l 3000
```

### 3. Reverse Proxy Setup (Nginx)

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
    }

    location /api {
        proxy_pass http://localhost:5000;
    }
}
```

## 🔧 Troubleshooting

### Common Issues

1. **TTS Not Working**

   - Check browser compatibility
   - Verify microphone permissions
   - Test with different voices

2. **Database Connection Errors**

   - Verify MongoDB is running
   - Check connection string format
   - Ensure database permissions

3. **CORS Issues**
   - Update CORS_ORIGIN environment variable
   - Check frontend proxy configuration
   - Verify API endpoint URLs

### Debugging

```bash
# Backend logs
cd backend
DEBUG=* npm run dev

# Frontend development mode
cd frontend
npm run dev -- --debug
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and add tests
4. Commit your changes: `git commit -am 'Add feature'`
5. Push to the branch: `git push origin feature-name`
6. Submit a pull request

### Code Style

- Use ESLint and Prettier for formatting
- Follow React and Node.js best practices
- Write comprehensive tests for new features
- Update documentation for API changes

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support and questions:

- Create an issue on GitHub
- Email: support@fraudawareness.com
- Documentation: [Wiki](wiki-link)

## 🙏 Acknowledgments

- **Noto Fonts** for Telugu typography support
- **Web Speech API** for text-to-speech functionality
- **MongoDB** for reliable data storage
- **React Community** for excellent tooling and support

---

**Version**: 1.0.0  
**Last Updated**: November 2024  
**Author**: Sampreeth
#   c y b e r s a f e t y _ q v 2  
 