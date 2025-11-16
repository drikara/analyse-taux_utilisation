export default function Header() {
  return (
    <header className="border-b border-black bg-black  shadow-sm">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-orange-500">Analyse Orange</h1>
            <p className="mt-1 text-white">Analysez vos données de visite</p>
          </div>
         
        </div>
      </div>
    </header>
  );
}
