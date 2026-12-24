import { useI18n } from '../../i18n'
import Twine from '../ui/Twine'

const FLOW = [
  { t: 'Pre-order', s: 'Design your bake, pick a day and a pickup round.' },
  { t: 'Pay by QR', s: 'Scan PromptPay and upload your slip.' },
  { t: 'We bake', s: 'Confirmed orders go straight into tomorrow’s production.' },
  { t: 'Pickup or delivery', s: 'A LINE message lands when it’s fresh out of the oven.' },
]

/** The twine comes down from the menu, strings the four steps together and ends in a bow. */
export default function HowItWorks() {
  const { t } = useI18n()
  return (
    <section id="how" className="relative isolate scroll-mt-14 overflow-hidden pb-20 md:pb-28">
      <div className="relative isolate px-5 pb-10 pt-16 md:px-[5vw] md:pb-20 md:pt-24">
        <Twine className="-z-10 hidden md:block" d="M 97.5 0 C 97 50, 62 24, 48 60 S 2.5 72, 2.5 100" />
        <Twine className="-z-10 md:hidden" d="M 97.5 0 C 97.5 26, 2.5 10, 2.5 34 L 2.5 76 C 2.5 90, 9 88, 9 100" />
        <h2 className="display text-[14vw] md:text-[6.4vw]">{['Choose.', 'Create.', 'Bake.'].map((w) => t(w)).join(' ')}</h2>
      </div>
      <ol className="relative isolate grid gap-9 px-5 md:grid-cols-4 md:gap-8 md:px-[5vw]">
        <Twine className="-z-10 hidden md:block" d="M 2.5 0 C 2.5 20, 10 17, 28 17 S 52 20, 74 16 S 88 17, 90 16" />
        <Twine className="-z-10 md:hidden" d="M 9 0 C 8 30, 10 60, 9 84" />
        {FLOW.map((f, i) => (
          <li key={f.t} className="flex gap-5 md:block">
            <span className="poster-type flex h-14 w-10 shrink-0 items-center justify-center bg-cocoa pt-1 text-3xl text-highlight">{i + 1}</span>
            <div className="md:mt-6">
              <p className="text-xl font-bold leading-tight">{t(f.t)}</p>
              <p className="mt-2 max-w-[30ch] text-[16px] leading-relaxed text-cocoa/80">{t(f.s)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
