export default function Footer() {
  return (
    <footer className="bg-field-900 text-field-200 mt-auto">
      <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
        <p className="font-display text-lg text-white">
          Agri<span className="text-harvest-400">Link</span>
        </p>
        <p>&copy; {new Date().getFullYear()} AgriLink. Connecting farms to homes.</p>
      </div>
    </footer>
  );
}
