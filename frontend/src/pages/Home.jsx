import { Link } from 'react-router-dom';
import { FiMapPin, FiShield, FiTrendingUp } from 'react-icons/fi';

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-field-700 text-white">
        <div className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="uppercase tracking-widest text-harvest-300 text-xs font-semibold mb-3">
              Field to table, no middleman
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-tight mb-5">
              Buy straight from the farmer who grew it.
            </h1>
            <p className="text-field-100 text-lg mb-8 max-w-md">
              AgriLink connects farmers directly with consumers nearby — fairer prices for
              growers, fresher produce for you, and full transparency in between.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/products" className="bg-harvest-400 text-field-900 px-6 py-3 rounded-md font-semibold hover:bg-harvest-300 transition-colors">
                Browse Produce
              </Link>
              <Link to="/register" className="border border-white/40 px-6 py-3 rounded-md font-semibold hover:bg-white/10 transition-colors">
                Sell as a Farmer
              </Link>
            </div>
          </div>
          <div className="hidden md:block">
            <div className="rounded-2xl bg-field-800/60 border border-field-500/40 p-8 space-y-4">
              <div className="flex items-center gap-3 text-harvest-300">
                <FiMapPin /> <span className="font-medium">Discover farmers within your radius</span>
              </div>
              <div className="flex items-center gap-3 text-harvest-300">
                <FiTrendingUp /> <span className="font-medium">Farmers set fair, transparent prices</span>
              </div>
              <div className="flex items-center gap-3 text-harvest-300">
                <FiShield /> <span className="font-medium">Verified accounts, secure checkout</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="font-display text-2xl font-semibold mb-8 text-center">How AgriLink works</h2>
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            {
              title: 'Farmers list what they grow',
              body: 'Crops, dairy, and produce go up with price, quantity, and location — updated as harvests come in.',
            },
            {
              title: 'Consumers find what\u2019s nearby',
              body: 'Search by category or discover farms within a set radius, sorted by distance.',
            },
            {
              title: 'Order directly, track it through',
              body: 'Place an order, and follow it from confirmed to harvested to delivered.',
            },
          ].map((step, i) => (
            <div key={step.title} className="card p-6">
              <span className="text-harvest-500 font-display text-3xl font-semibold">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="font-semibold mt-3 mb-2">{step.title}</h3>
              <p className="text-sm text-field-500">{step.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
