function Error({ statusCode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">
          {statusCode ? `שגיאה ${statusCode}` : 'שגיאה'}
        </h1>
        <p className="text-gray-600 mb-6">משהו השתבש. נסה שוב.</p>
        <a href="/" className="bg-blue-600 text-white px-6 py-2 rounded-xl">חזרה לדף הבית</a>
      </div>
    </div>
  )
}

Error.getInitialProps = ({ res, err }) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404
  return { statusCode }
}

export default Error
