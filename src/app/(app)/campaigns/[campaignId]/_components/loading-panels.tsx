// While the campaign loads: the whole page on the first visit, or only the tab's
// area when moving between tabs (the name and tabs stay).
export function PageLoading() {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <LoadingCard />
    </main>
  )
}

export function TabLoading() {
  return <LoadingCard />
}

function LoadingCard() {
  return (
    <div className="w-full max-w-sm rounded-lg border border-green-900 bg-zinc-900 p-8 text-center">
      <p className="text-sm text-zinc-400">Loading...</p>
    </div>
  )
}
