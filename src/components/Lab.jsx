import { PRODUCTS } from '../data/products'
import { stagesOf } from '../lib/config'
import BakeryVisual from './visuals/BakeryVisual'

/** Dev route (#/lab): every bake at every story stage — a contact sheet for the renderers. */
export default function Lab() {
  return (
    <div className="px-6 pb-20 pt-28">
      <h1 className="display text-5xl">Stage lab</h1>
      <div className="mt-10 space-y-10">
        {PRODUCTS.map((p) => (
          <div key={p.type}>
            <p className="eyebrow mb-2">{p.name}</p>
            <div className="flex flex-wrap gap-2">
              {stagesOf(p).map((s) => (
                <div key={s} className="w-[150px] rounded-2xl border border-line bg-highlight p-1 text-center">
                  <BakeryVisual type={p.type} stage={s} />
                  <p className="pb-1 text-[10px] uppercase tracking-wider text-cocoa/50">{s}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
