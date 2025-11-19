import React from 'react';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Copy, 
  RefreshCw, 
  BarChart3,
  Clock,
  User
} from 'lucide-react';
import { utils } from '../services/api';

const ResultView = ({
  result,
  language,
  onRestart,
  onChangeLanguage,
  loading = false
}) => {
  const texts = {
    telugu: {
      title: 'మీ రిస్క్ స్కోర్',
      riskLevel: 'ప్రమాద స్థాయి',
      score: 'స్కోర్',
      token: 'మీ యూనిక్ టోకెన్',
      tokenCopied: 'టోకెన్ కాపీ చేయబడింది!',
      copyToken: 'టోకెన్ కాపీ చేయండి',
      interpretation: 'వివరణ',
      recommendation: 'సిఫార్సు',
      statistics: 'గణాంకాలు',
      questionsAnswered: 'సమాధానం ఇచ్చిన ప్రశ్నలు',
      averageTime: 'సగటు సమయం',
      completedAt: 'పూర్తయిన సమయం',
      participantName: 'పేరు',
      restartQuestionnaire: 'మళ్లీ ప్రారంభించండి',
      changeLanguage: 'భాష మార్చండి',
      lowRisk: 'తక్కువ ప్రమాదం',
      mediumRisk: 'మధ్యస్థ ప్రమాదం',
      highRisk: 'ఎక్కువ ప్రమాదం',
      seconds: 'సెకన్లు',
      keepTokenSafe: 'ఈ టోకెన్‌ను సురక్షితంగా ఉంచండి. తరువాత మీ ఫలితాలను చూడటానికి ఇది అవసరం.',
      emergencyHelp: 'తక్షణ సహాయం అవసరం!',
      fraudHelpline: 'మీరు ఏదైనా మోసం లేదా బలవంతం అనుమానిస్తే, దయచేసి వెంటనే 1930కు కాల్ చేయండి.',
      callNow: 'ఇప్పుడే కాల్ చేయండి!'
    },
    english: {
      title: 'Your Risk Assessment',
      riskLevel: 'Risk Level',
      score: 'Score',
      token: 'Your Unique Token',
      tokenCopied: 'Token copied to clipboard!',
      copyToken: 'Copy Token',
      interpretation: 'Interpretation',
      recommendation: 'Recommendation',
      statistics: 'Statistics',
      questionsAnswered: 'Questions Answered',
      averageTime: 'Average Response Time',
      completedAt: 'Completed At',
      participantName: 'Participant Name',
      restartQuestionnaire: 'Take Quiz Again',
      changeLanguage: 'Change Language',
      lowRisk: 'Low Risk',
      mediumRisk: 'Medium Risk',
      highRisk: 'High Risk',
      seconds: 'seconds',
      keepTokenSafe: 'Keep this token safe. You will need it to view your results later.',
      emergencyHelp: 'IMMEDIATE HELP NEEDED!',
      fraudHelpline: 'If you suspect any fraud or coercion, please call 1930 immediately.',
      callNow: 'Call Now!'
    }
  };

  const t = texts[language] || texts.english;

  const handleCopyToken = async () => {
    try {
      await navigator.clipboard.writeText(result.tokenNumber);
      // You might want to show a toast notification here
      console.log(t.tokenCopied);
    } catch (error) {
      console.error('Failed to copy token:', error);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = result.tokenNumber;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
  };

  const getRiskIcon = (riskLabel) => {
    const normalizedLabel = riskLabel.toLowerCase();
    if (normalizedLabel.includes('low') || normalizedLabel.includes('తక్కువ')) {
      return <CheckCircle size={48} />;
    } else if (normalizedLabel.includes('high') || normalizedLabel.includes('ఉన్నత')) {
      return <AlertTriangle size={48} />;
    }
    return <Shield size={48} />;
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString(language === 'telugu' ? 'te-IN' : 'en-IN');
  };

  const formatResponseTime = (timeMs) => {
    return `${(timeMs / 1000).toFixed(1)} ${t.seconds}`;
  };

  if (loading) {
    return (
      <div className="result-view">
        <div className="loading">
          <div className="loading-spinner" />
          <p className={language === 'telugu' ? 'telugu-text' : ''}>
            {language === 'telugu' ? 'ఫలితాలు లోడ్ అవుతున్నాయి...' : 'Loading results...'}
          </p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="result-view">
        <div className="error-container">
          <AlertTriangle size={48} />
          <h3>{language === 'telugu' ? 'ఫలితాలు దొరకలేదు' : 'Results not found'}</h3>
          <p className={language === 'telugu' ? 'telugu-text' : ''}>
            {language === 'telugu' 
              ? 'దయచేసి మళ్లీ ప్రయత్నించండి లేదా కొత్త ప్రశ్నావళి ప్రారంభించండి'
              : 'Please try again or start a new questionnaire'
            }
          </p>
        </div>
      </div>
    );
  }

  // Debug log
  console.log('ResultView received result:', result);

  const riskClass = utils.getRiskLevelClass(result.riskLabel);

  return (
    <div className="result-view-container">
      <div className="floating-bg floating-bg-1"></div>
      <div className="floating-bg floating-bg-2"></div>
      <div className="floating-bg floating-bg-3"></div>
      
      <div className="result-view glass-card">
        {/* Header */}
        <div className="result-header">
          <h1 className={language === 'telugu' ? 'telugu-text bold' : ''}>
            {t.title}
          </h1>
        </div>

      {/* Main Score Display */}
      <div className="result-main-score">
        <div className={`risk-icon ${result.riskColor || riskClass}`}>
          {getRiskIcon(result.riskLabel?.english || result.riskLabel)}
        </div>
        <div className={`risk-score ${result.riskColor || riskClass}`}>
          {result.riskPercentage !== undefined ? `${result.riskPercentage.toFixed(1)}%` : '0.0%'}
        </div>
        <div className={`risk-label ${result.riskColor || riskClass} ${language === 'telugu' ? 'telugu-text bold' : ''}`}>
          {language === 'telugu' 
            ? (result.riskLabel?.telugu || result.riskLabel || 'Unknown') 
            : (result.riskLabel?.english || result.riskLabel || 'Unknown')
          }
        </div>
      </div>

      {/* Token Display */}
      <div className="result-token">
        <h3 className={language === 'telugu' ? 'telugu-text' : ''}>
          {t.token}
        </h3>
        <div className="token-container">
          <div className="token-value">
            {result.tokenNumber || 'N/A'}
          </div>
          <button 
            className="btn btn-secondary btn-small"
            onClick={handleCopyToken}
            title={t.copyToken}
          >
            <Copy size={16} />
          </button>
        </div>
        <p className={`token-note ${language === 'telugu' ? 'telugu-text' : ''}`}>
          {t.keepTokenSafe}
        </p>
      </div>

      {/* Fraud Helpline Message */}
      <div className="fraud-helpline-alert">
        <div className="helpline-icon">
          📞
        </div>
        <div className="helpline-content">
          <div className="helpline-number">
            <a href="tel:1930" className="helpline-link">1930</a>
          </div>
          <p className={`helpline-message ${language === 'telugu' ? 'telugu-text' : ''}`}>
            {language === 'telugu' ? t.fraudHelpline : t.fraudHelpline}
          </p>
        </div>
      </div>

      {/* Risk Assessment Summary */}
      <div className="result-interpretation">
        <h3 className={language === 'telugu' ? 'telugu-text' : ''}>
          {t.interpretation}
        </h3>
        <div className={`interpretation-content ${language === 'telugu' ? 'telugu-text' : ''}`}>
          <div className="interpretation-message">
            {language === 'telugu' 
              ? `మీ రిస్క్ స్కోర్ ${result.riskPercentage?.toFixed(1) || 0}% ఉంది. ఇది ${result.riskLabel?.telugu || result.riskLabel || 'అనుమానిత'} స్థాయిని సూచిస్తుంది.`
              : `Your risk score is ${result.riskPercentage?.toFixed(1) || 0}%. This indicates a ${result.riskLabel?.english || result.riskLabel || 'unknown'} level of fraud risk.`
            }
          </div>
          
          {/* Always show fraud helpline for high risk */}
          {(result.riskLevel === 'high' || (result.riskPercentage && result.riskPercentage > 70)) && (
            <div className="urgent-help-box">
              <div className="urgent-help-text">
                ⚠️ {language === 'telugu' 
                  ? 'మీరు మోసం లేదా బలవంతం అనుమానిస్తే వెంటనే చర్యలు తీసుకోండి!'
                  : 'If you suspect fraud or coercion, take immediate action!'
                }
              </div>
              <a href="tel:1930" className="urgent-help-button">
                📞 {language === 'telugu' ? '1930 కాల్ చేయండి' : 'Call 1930 Now'}
              </a>
            </div>
          )}
          
          <div className="interpretation-recommendation">
            <strong>{t.recommendation}:</strong> 
            <div className="recommendation-text">
              {language === 'telugu' 
                ? (result.riskLevel === 'high' || (result.riskPercentage && result.riskPercentage > 70)
                  ? 'మీరు అధిక రిస్క్‌లో ఉన్నారు. ఎలాంటి వ్యక్తిగత సమాచారం లేదా డబ్బు ఇవ్వవద్దు. వెంటనే 1930కు కాల్ చేయండి.'
                  : result.riskLevel === 'medium' || (result.riskPercentage && result.riskPercentage > 30)
                  ? 'మీరు మధ్యస్థ రిస్క్‌లో ఉన్నారు. జాగ్రత్తగా ఉండండి మరియు అనుమానాస్పద కాల్‌లను నివేదించండి.'
                  : 'మీరు తక్కువ రిస్క్‌లో ఉన్నారు. మంచి అవగాహన ఉంది, కానీ ఎల్లప్పుడూ జాగ్రత్తగా ఉండండి.'
                )
                : (result.riskLevel === 'high' || (result.riskPercentage && result.riskPercentage > 70)
                  ? 'You are at high risk. Do not share any personal information or money. Call 1930 immediately.'
                  : result.riskLevel === 'medium' || (result.riskPercentage && result.riskPercentage > 30)
                  ? 'You are at medium risk. Stay alert and report suspicious calls to authorities.'
                  : 'You are at low risk. Good awareness, but always remain vigilant against fraud attempts.'
                )
              }
            </div>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="result-statistics">
        <h3 className={language === 'telugu' ? 'telugu-text' : ''}>
          <BarChart3 size={24} />
          {t.statistics}
        </h3>
        <div className="statistics-grid">
          <div className="statistic-item">
            <div className="statistic-label">
              {t.questionsAnswered}
            </div>
            <div className="statistic-value">
              {result.totalQuestions || 19}
            </div>
          </div>
          <div className="statistic-item">
            <div className="statistic-label">
              {t.completedAt}
            </div>
            <div className="statistic-value">
              {formatDateTime(result.completedAt || result.createdAt || new Date())}
            </div>
          </div>
          {result.name && (
            <div className="statistic-item">
              <div className="statistic-label">
                {t.participantName}
              </div>
              <div className="statistic-value">
                {result.name}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="result-actions">
        <button
          className={`btn btn-primary ${language === 'telugu' ? 'telugu-text' : ''}`}
          onClick={onRestart}
        >
          <RefreshCw size={20} />
          {t.restartQuestionnaire}
        </button>
        <button
          className={`btn btn-outline ${language === 'telugu' ? 'telugu-text' : ''}`}
          onClick={onChangeLanguage}
        >
          {t.changeLanguage}
        </button>
      </div>
      </div>
    </div>
  );
};

export default ResultView;