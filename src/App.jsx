import React, { createContext, useContext, useState, useEffect } from 'react';

// Translation object for EN and TH
const translations = {
  en: {
    welcome: 'Welcome',
    themeLabel: 'Theme',
    languageLabel: 'Language',
    resetButton: 'Reset Settings',
    currentTheme: 'Current Theme',
    currentLanguage: 'Current Language',
    previewMessage: 'This is your preference preview.',
    light: 'Light',
    dark: 'Dark',
  },
  th: {
    welcome: 'ยินดีต้อนรับ',
    themeLabel: 'ธีม',
    languageLabel: 'ภาษา',
    resetButton: 'รีเซ็ตการตั้งค่า',
    currentTheme: 'ธีมปัจจุบัน',
    currentLanguage: 'ภาษาปัจจุบัน',
    previewMessage: 'นี่คือหน้าตัวอย่างการตั้งค่า',
    light: 'สว่าง',
    dark: 'มืด',
  },
};

// Create Context
const SettingsContext = createContext(null);

// Settings Provider Component
export function SettingsProvider({ children }) {
  const [theme, setTheme] = useState('light');
  const [language, setLanguage] = useState('en');

  // Load from localStorage on mount (REQUIREMENT 2)
  useEffect(() => {
    const saved = localStorage.getItem('app-settings');
    if (saved) {
      try {
        const settings = JSON.parse(saved);
        if (settings.theme) setTheme(settings.theme);
        if (settings.language) setLanguage(settings.language);
      } catch (error) {
        console.error('Failed to parse settings:', error);
      }
    }
  }, []); // Empty array = run once on mount

  // Save to localStorage when settings change 
  useEffect(() => {
    const settings = { theme, language };
    localStorage.setItem('app-settings', JSON.stringify(settings));
  }, [theme, language]); 

  // Reset to defaults
  const resetSettings = () => {
    setTheme('light');
    setLanguage('en');
  };

  // Context value
  const value = {
    theme,
    language,
    setTheme,
    setLanguage,
    resetSettings,
    t: translations[language], // Current translations
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

// Custom hook to use settings
export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return context;
}

//Header - Shows welcome message in selected language
function Header() {
  const { t, theme } = useSettings();

  return (
    <header className={`header ${theme}`}>
      <div className="header-content">
        <h1 className="header-title">{t.welcome}</h1>
        <div className="header-decoration"></div>
      </div>
    </header>
  );
}

//SettingsPanel - Theme and Language Selection
function SettingsPanel() {
  const { theme, language, setTheme, setLanguage, resetSettings, t } = useSettings();

  return (
    <div className={`settings-panel ${theme}`}>
      {/* Theme Selection */}
      <div className="settings-section">
        <label className="settings-label">{t.themeLabel}</label>
        <div className="button-group">
          <button
            className={`theme-button ${theme === 'light' ? 'active' : ''}`}
            onClick={() => setTheme('light')}
          >
            <span className="icon">☀️</span>
            {t.light}
          </button>
          <button
            className={`theme-button ${theme === 'dark' ? 'active' : ''}`}
            onClick={() => setTheme('dark')}
          >
            <span className="icon">🌙</span>
            {t.dark}
          </button>
        </div>
      </div>

      {/* Language Selection */}
      <div className="settings-section">
        <label className="settings-label">{t.languageLabel}</label>
        <div className="button-group">
          <button
            className={`language-button ${language === 'en' ? 'active' : ''}`}
            onClick={() => setLanguage('en')}
          >
            <span className="flag">🇬🇧</span>
            EN
          </button>
          <button
            className={`language-button ${language === 'th' ? 'active' : ''}`}
            onClick={() => setLanguage('th')}
          >
            <span className="flag">🇹🇭</span>
            TH
          </button>
        </div>
      </div>

      {/* Reset Button */}
      <button className="reset-button" onClick={resetSettings}>
        <span className="reset-icon">↻</span>
        {t.resetButton}
      </button>
    </div>
  );
}

//PreviewCard - Shows current settings and preview message
function PreviewCard() {
  const { theme, language, t } = useSettings();

  return (
    <div className={`preview-card ${theme}`}>
      <div className="preview-header">
        <div className="preview-badge">Preview</div>
      </div>
      
      <div className="preview-content">
        <div className="preview-item">
          <span className="preview-key">{t.currentTheme}:</span>
          <span className="preview-value theme-value">
            {theme === 'light' ? t.light : t.dark}
          </span>
        </div>
        
        <div className="preview-item">
          <span className="preview-key">{t.currentLanguage}:</span>
          <span className="preview-value language-value">
            {language.toUpperCase()}
          </span>
        </div>
        
        <div className="preview-divider"></div>
        
        <p className="preview-message">{t.previewMessage}</p>
      </div>
    </div>
  );
}

// Main App Component
export default function App() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <SettingsProvider>
      <AppContent mounted={mounted} />
    </SettingsProvider>
  );
}

// App Content 
function AppContent({ mounted }) {
  const { theme } = useSettings();

  return (
    <div className={`app ${theme} ${mounted ? 'mounted' : ''}`}>
      <div className="app-background">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>
      
      <div className="app-container">
        <Header />
        
        <main className="main-content">
          <div className="content-grid">
            <SettingsPanel />
            <PreviewCard />
          </div>
        </main>

        <footer className="app-footer">
          <p>Built with React • Settings persist via localStorage</p>
        </footer>
      </div>
    </div>
  );
}