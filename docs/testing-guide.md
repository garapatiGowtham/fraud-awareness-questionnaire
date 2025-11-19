# Testing Guide

## Manual Testing Checklist

### 1. Language Selection

- [ ] Application starts with language selection screen
- [ ] Telugu and English options are clearly visible
- [ ] Language selection persists in localStorage
- [ ] UI properly switches between languages

### 2. Welcome Form

- [ ] Name field accepts UTF-8 characters (Telugu text)
- [ ] Mobile number validation works (10 digits, starts with 6-9)
- [ ] Form submission creates session successfully
- [ ] Error handling displays proper messages

### 3. Text-to-Speech (TTS)

- [ ] Questions are automatically read in selected language
- [ ] Play/Pause/Stop controls work correctly
- [ ] Telugu TTS uses `te-IN` voice settings
- [ ] English TTS uses `en-IN` voice settings
- [ ] Graceful fallback when TTS is not supported

### 4. Questionnaire Flow

- [ ] Questions display in correct language
- [ ] Answer buttons work and show selection
- [ ] Navigation between questions functions
- [ ] Progress bar updates correctly
- [ ] Previous/Next button states are accurate

### 5. Answer Recording

- [ ] Response times are captured accurately
- [ ] All answer types (Yes/No/Don't Know) work
- [ ] Answers persist when navigating between questions
- [ ] Submit button only appears when all questions answered

### 6. Score Calculation

- [ ] Risk percentage calculates correctly
- [ ] Risk level mapping works (Low/Medium/High)
- [ ] Risk level displays in selected language
- [ ] Score interpretation shows appropriate message

### 7. Results Display

- [ ] Unique token is generated and displayed
- [ ] Risk score and level are prominent
- [ ] Statistics show correct values
- [ ] Copy token functionality works
- [ ] Restart and language change options available

### 8. Responsive Design

- [ ] Works on desktop (1920x1080)
- [ ] Works on tablet (768x1024)
- [ ] Works on mobile (375x667)
- [ ] Touch interactions work on mobile
- [ ] Text remains readable at all sizes

### 9. Accessibility

- [ ] Screen reader compatibility
- [ ] Keyboard navigation works
- [ ] Color contrast meets WCAG standards
- [ ] Focus indicators are visible
- [ ] ARIA labels are properly set

### 10. API Integration

- [ ] Session creation API works
- [ ] Questions API returns correct data
- [ ] Submission API processes answers
- [ ] Result retrieval API functions
- [ ] Error handling for network issues

## Test Data

### Valid Test Users

```json
{
  "name": "తెస్ట్ యూజర్",
  "mobile": "9876543210",
  "language": "telugu"
}

{
  "name": "Test User",
  "mobile": "8765432109",
  "language": "english"
}
```

### Invalid Test Cases

```json
{
  "name": "",
  "mobile": "9876543210",
  "language": "english"
}

{
  "name": "Test User",
  "mobile": "123456789",
  "language": "english"
}
```

## Browser Testing Matrix

| Browser | Desktop | Mobile | TTS Support | Status       |
| ------- | ------- | ------ | ----------- | ------------ |
| Chrome  | ✅      | ✅     | ✅          | Full Support |
| Firefox | ✅      | ✅     | ⚠️          | Limited TTS  |
| Safari  | ✅      | ✅     | ✅          | Good Support |
| Edge    | ✅      | ✅     | ✅          | Full Support |

## Performance Testing

### Metrics to Check

- [ ] Page load time < 3 seconds
- [ ] TTS response time < 1 second
- [ ] API response time < 500ms
- [ ] No memory leaks during questionnaire
- [ ] Smooth animations and transitions

### Load Testing

```bash
# Test backend with concurrent users
npm install -g artillery
artillery run load-test.yml
```

## Deployment Testing

### Docker Testing

```bash
# Test full stack with Docker
docker-compose up -d
docker-compose logs -f

# Health checks
curl http://localhost:5000/health
curl http://localhost:3000
```

### Environment Testing

- [ ] Development environment works
- [ ] Production build completes
- [ ] Environment variables load correctly
- [ ] Database connection successful
- [ ] CORS configuration working

## Security Testing

### Input Validation

- [ ] XSS prevention (script injection)
- [ ] SQL injection prevention
- [ ] Rate limiting active
- [ ] CORS headers correct
- [ ] Helmet.js security headers

### Session Security

- [ ] Tokens are cryptographically secure
- [ ] UIDs are properly formatted UUIDs
- [ ] No sensitive data in localStorage
- [ ] Secure HTTP headers present

## Regression Testing

Run after any code changes:

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# Full integration test
npm run test:integration
```

## Bug Report Template

```markdown
## Bug Description

Brief description of the issue

## Steps to Reproduce

1. Step one
2. Step two
3. Step three

## Expected Behavior

What should happen

## Actual Behavior

What actually happens

## Environment

- Browser:
- OS:
- Language:
- Screen Size:

## Screenshots

Attach relevant screenshots

## Additional Notes

Any other relevant information
```

## Test Completion Criteria

- [ ] All manual test cases pass
- [ ] No critical or high-priority bugs
- [ ] Performance metrics within acceptable range
- [ ] All browsers show acceptable functionality
- [ ] Accessibility requirements met
- [ ] Security tests pass
- [ ] Documentation is up to date
