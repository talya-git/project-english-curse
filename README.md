# SpeakIT Pro Academy 🎓

פלטפורמה דיגיטלית ללמידת אנגלית והכנה לבגרויות

## התקנה מהירה

### 1. התקנת dependencies
```bash
npm install
```

### 2. הגדרת API Key
צרי קובץ `.env.local` בתיקיית הפרויקט:
```
NEXT_PUBLIC_GEMINI_API_KEY=your_key_here
```

לקבלת מפתח חינמי: https://aistudio.google.com/app/apikey

### 3. הוספת חומרי לימוד
שימי את קבצי ה-Word שלך בתיקיית `content/` לפי סוכן:
```
content/
├── miri/          ← חומרי דקדוק (קבצי .txt)
├── shira/         ← חומרי ספרות
├── tehila/        ← חומרי COBE
├── netanel/       ← חומרי כתיבה
├── yossi-vocab/   ← אוצר מילים
├── yossi-unseen/  ← אנסינים
├── miller/        ← בוק ריפורט
└── speakit-biz/   ← אנגלית עסקית
```

**חשוב:** המרי את קבצי ה-Word ל-.txt לפני ההעלאה.
(אפשר לפתוח ב-Word ולשמור כ-Plain Text)

### 4. הרצה
```bash
npm run dev
```
האתר יעלה ב: http://localhost:3000

## העלאה ל-Netlify

1. צרי חשבון ב-https://netlify.com
2. חברי את הפרויקט מ-GitHub (או גררי את התיקייה)
3. הגדרות Build:
   - Build command: `npm run build`
   - Publish directory: `.next`
4. הוסיפי Environment Variable:
   - `NEXT_PUBLIC_GEMINI_API_KEY` = המפתח שלך

## מבנה הפרויקט
```
speakit-pro/
├── src/
│   ├── pages/
│   │   ├── index.js          ← דף הבית (בחירת מנטור)
│   │   ├── chat/[agentId].js ← דף הצ'אט
│   │   └── api/chat.js       ← API לGemini
│   ├── components/
│   │   ├── AgentCard.js      ← כרטיס מנטור
│   │   └── PaymentPopup.js   ← popup תשלום
│   └── styles/
│       └── globals.css       ← עיצוב
├── content/                   ← חומרי הלימוד שלך
└── package.json
```
