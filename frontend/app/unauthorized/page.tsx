export default function UnauthorizedPage() {
  return (
    <main className="flex items-center justify-center min-h-screen bg-red-50">
      <div className="text-center text-red-600">
        <h1 className="text-3xl font-bold">Unauthorized 🚫</h1>
        <p className="mt-2">You are not allowed to access this page.</p>
      </div>
    </main>
  )
}
