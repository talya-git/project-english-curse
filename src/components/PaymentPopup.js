export default function PaymentPopup({ onClose }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
        <div className="text-5xl mb-4">🎓</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">נהנית מהניסיון?</h2>
        <p className="text-gray-600 mb-6">
          הניסיון החינמי שלך הסתיים. הירשם/י למנוי כדי לקבל גישה מלאה לכל המנטורים!
        </p>

        <div className="bg-blue-50 rounded-xl p-4 mb-6">
          <p className="text-3xl font-bold text-blue-900">₪79<span className="text-lg font-normal text-gray-500">/חודש</span></p>
          <ul className="text-sm text-gray-600 mt-3 space-y-1">
            <li>✅ גישה לכל 8 המנטורים</li>
            <li>✅ תרגול קולי ללא הגבלה</li>
            <li>✅ דוחות התקדמות</li>
            <li>✅ הכנה מלאה לבגרות</li>
          </ul>
        </div>

        <button
          onClick={() => alert('כאן יתחבר שער התשלום (Stripe/Tranzila)')}
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold text-lg hover:bg-blue-700 transition mb-3"
        >
          הרשמה ותשלום
        </button>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-sm"
        >
          אולי אחר כך
        </button>
      </div>
    </div>
  )
}
