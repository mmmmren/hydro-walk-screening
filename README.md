# 🧠 HydroWalk - Brain Hydrocephalus Screening App

<div align="center">

![HydroWalk Logo](https://img.shields.io/badge/HydroWalk-Brain%20Screening-blue?style=for-the-badge&logo=medical-cross)

**A Mobile-Based Early Screening Application for Brain Hydrocephalus**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=flat&logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)

</div>

## 🎯 Project Overview

HydroWalk is a professional mobile application for early screening of brain hydrocephalus, utilizing three standardized medical tests to help identify potential hydrocephalus symptoms. The application employs Progressive Web App (PWA) technology, supporting offline usage while protecting user privacy.

### 🏥 Medical Background
Hydrocephalus is a condition caused by disrupted cerebrospinal fluid circulation, where early diagnosis is crucial for treatment effectiveness. This application is based on international standard neurological assessment methods, providing healthcare professionals and patients with a convenient preliminary screening tool.

## ✨ Core Features

### 🚶‍♂️ 6-Minute Walk Test (6MWT)
- **GPS Trajectory Recording**: Precise measurement of walking distance and path
- **Gait Analysis**: Step count, frequency, and length calculation based on IMU sensors
- **Real-time Monitoring**: Voice guidance and progress reminders
- **Risk Assessment**: Fall risk evaluation based on walking speed

### 🏃‍♂️ Timed Up and Go Test (TUG)
- **Motion Detection**: Automatic recognition of sit-stand-walk-turn-sit sequence
- **Time Measurement**: High-precision timing with pause and resume support
- **Balance Assessment**: Evaluation of mobility and balance function
- **Fall Risk**: Risk stratification based on completion time

### 🧠 Cognitive Assessment (MMSE)
- **Interactive Q&A**: Covering orientation, memory, calculation, and other dimensions
- **Voice Interaction**: Support for voice input and TTS speech playback
- **Drawing Analysis**: Automatic scoring of clock drawing test
- **Cognitive Scoring**: Standardized MMSE scoring system

### 📊 Intelligent Risk Assessment
- **Multi-dimensional Data Fusion**: Combining gait, balance, and cognitive test results
- **Medical-grade Algorithms**: Risk assessment models based on clinical research
- **Personalized Reports**: Detailed test results and recommendations
- **Trend Analysis**: Historical data comparison and change trends

## 🛠️ Technical Architecture

### Frontend Tech Stack
```typescript
React + TypeScript    // Type-safe component development
PWA (Progressive Web App)  // Native mobile experience
React Navigation     // Navigation and routing management
React Native Sensors // Sensor data access
```

### Core Service Layer
```typescript
SensorService       // Multi-sensor data fusion (GPS + IMU)
PermissionService   // Cross-platform permission management
VoiceService       // Speech synthesis and recognition
AuthService        // User authentication and session management
DataStorageService // Local encrypted storage
```

### Data Processing
```typescript
Risk Assessment Algorithms // Medical-grade risk stratification models
Gait Analysis Algorithms  // Peak detection and coefficient of variation
Image Recognition         // Automatic scoring for drawing tests
Encrypted Storage System  // AES-encrypted local data protection
```

## 🚀 Quick Start

### System Requirements
- Node.js 16+ 
- npm or yarn
- Mobile device with sensor support (recommended)

### Installation and Setup
```bash
# Clone the repository
git clone https://github.com/mmmmren/hydro-walk-screening.git
cd hydro-walk-screening

# Install dependencies
npm install

# Start development server
npm start

# Start enhanced application (recommended)
node mobile-web-app-enhanced.js
```

### Access the Application
- **Local Access**: http://localhost:3000
- **Network Access**: http://[your-ip]:3000
- **Mobile Devices**: Connect to the same WiFi and access the network address

## 📱 Device Compatibility

### ✅ Supported Platforms
- **iOS**: Safari 14+ (DeviceMotion API support)
- **Android**: Chrome 80+ (sensor permission support)
- **Desktop**: Chrome, Firefox, Safari, Edge

### 🔧 Sensor Requirements
- **GPS/Location Services**: For 6MWT trajectory recording
- **Accelerometer/Gyroscope**: For gait analysis and TUG test
- **Microphone**: For voice interaction (optional)

### 📦 PWA Installation
- **iOS**: Safari → Share → Add to Home Screen
- **Android**: Chrome → Menu → Install App
- **Desktop**: Install icon in address bar

## 🔒 Privacy and Security

### Data Protection Strategy
- ✅ **Local-First**: All data stored only on user's device
- ✅ **Encrypted Storage**: AES-256 encryption for sensitive data
- ✅ **No Cloud Transfer**: Test data never uploaded to servers
- ✅ **Minimal Permissions**: Only request necessary permissions

### Compliance
- GDPR data protection compliance
- HIPAA medical data security standards
- Support for data export and deletion

## 📊 Test Data and Algorithms

### Medical Standards
- **6MWT Assessment**: Based on ATS guidelines for distance and speed evaluation
- **TUG Assessment**: References Podsiadlo & Richardson research
- **MMSE Scoring**: Standardized cognitive assessment scale

### Algorithm Implementation
```typescript
// Gait variability coefficient calculation
calculateGaitVariability(imuData: IMUData[]): number {
  const stepTimes = this.extractStepTimes(imuData);
  const mean = stepTimes.reduce((a, b) => a + b) / stepTimes.length;
  const variance = stepTimes.reduce((sum, time) => 
    sum + Math.pow(time - mean, 2), 0) / stepTimes.length;
  return Math.sqrt(variance) / mean;
}

// Risk stratification assessment
assessHydrocephalusRisk(results: CombinedResults): RiskLevel {
  const gaitScore = this.calculateGaitRisk(results.sixMWT);
  const cognitiveScore = this.calculateCognitiveRisk(results.mmse);
  const balanceScore = this.calculateBalanceRisk(results.tug);
  
  return this.classifyRiskLevel(
    gaitScore * 0.4 + cognitiveScore * 0.35 + balanceScore * 0.25
  );
}
```

## 🌍 Deployment Options

### Development Environment
```bash
npm start              # Development server
npm run android        # Android emulator (requires React Native environment)
npm run ios           # iOS simulator (requires Xcode)
```

### Production Deployment
```bash
# Local network deployment
node mobile-web-app-enhanced.js

# Docker container deployment
docker build -t hydro-walk .
docker run -p 3000:3000 hydro-walk

# Cloud server deployment (supports Vercel, Heroku, AWS, etc.)
npm run build
```

### Public Access
```bash
# Create public tunnel using ngrok
npm install -g ngrok
ngrok http 3000
```

## 🤝 Contributing

### Development Workflow
1. Fork the project repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Create a Pull Request

### Code Standards
- Use TypeScript for type-safe development
- Follow ESLint and Prettier conventions
- Write unit tests for core functionality
- Add JSDoc comments for documentation

## 📄 License

This project is licensed under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Thanks to all contributors for their efforts
- References international standard neurological assessment methods
- Uses excellent open-source components and libraries from the community

## 📞 Support and Feedback

- **Issue Reports**: [GitHub Issues](https://github.com/mmmmren/hydro-walk-screening/issues)
- **Feature Requests**: [GitHub Discussions](https://github.com/mmmmren/hydro-walk-screening/discussions)
- **Technical Support**: Check [Wiki](https://github.com/mmmmren/hydro-walk-screening/wiki) for detailed documentation

---

<div align="center">

**🧠 Empowering healthcare with technology, making screening more convenient and accurate**

Made with ❤️ for better healthcare

</div>