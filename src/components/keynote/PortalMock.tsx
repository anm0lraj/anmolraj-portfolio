// An illustrative mock of the RXD portal's shape (showcase, props, compare). Not a screenshot.
const items = ['Button', 'Text field', 'Select', 'Date picker', 'Data grid', 'Tabs', 'Dialog', 'Toast'];

export function PortalMock() {
  return (
    <div className="grid min-h-[22rem] grid-cols-1 text-[13px] text-[#cfd0d8] md:min-h-[32rem] md:grid-cols-[180px_minmax(0,1fr)]">
      <aside className="hidden border-r border-[#1f212b] p-4 md:block">
        <p className="mb-3 text-[11px] text-[#7c7d8a]">Components</p>
        <ul className="grid gap-1">
          {items.map((it, i) => (
            <li key={it} className={i === 0 ? 'rounded-md bg-[#f5b45a]/15 px-2 py-1.5 font-semibold text-[#f5b45a]' : 'px-2 py-1.5'}>{it}</li>
          ))}
        </ul>
      </aside>
      <div className="grid gap-4 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-lg font-semibold text-white">Button</p>
          <p className="flex gap-2 text-[11px]">
            <span className="rounded-full border border-[#343746] px-2 py-1">Showcase</span>
            <span className="rounded-full border border-[#343746] px-2 py-1">Playground</span>
            <span className="rounded-full bg-[#8b7cf6]/20 px-2 py-1 text-[#c4bbff]">Compare</span>
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="grid place-items-center gap-3 rounded-xl border border-[#1f212b] bg-[#101118] p-6">
            <p className="text-[11px] text-[#7c7d8a]">Current</p>
            <span className="rounded-md bg-[#3a63f5] px-4 py-2 font-semibold text-white">Save changes</span>
          </div>
          <div className="relative grid place-items-center gap-3 rounded-xl border border-[#8b7cf6]/50 bg-[#101118] p-6">
            <p className="text-[11px] text-[#c4bbff]">Updated, waiting for developer check</p>
            <span className="rounded-lg bg-[#315efb] px-4 py-2 font-semibold text-white shadow-[0_0_0_3px_#315efb33]">Save changes</span>
          </div>
        </div>
        <div className="hidden overflow-hidden rounded-xl border border-[#1f212b] md:block">
          {[['variant', 'primary | secondary | ghost'], ['size', 'sm | md | lg'], ['disabled', 'boolean'], ['token', 'color/action/primary']].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[140px_1fr] border-b border-[#1f212b] px-4 py-2 last:border-0">
              <span className="font-mono text-[#f5b45a]">{k}</span>
              <span className="font-mono text-[#9a9aa6]">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
