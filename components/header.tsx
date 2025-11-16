export default function Header() {
  return (
    <header className="border-b border-slate-200 bg-white shadow-sm">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Analytics Orange</h1>
            <p className="mt-1 text-slate-600">Analysez vos données de visite</p>
          </div>
          <div className="hidden md:block rounded-lg bg-teal-50 p-4">
            <p className="text-sm font-medium text-teal-900">
              Importez votre fichier Excel pour commencer
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
