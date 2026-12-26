/** One litre of coffee toward a two-litre goal: the spec's arithmetic beside the fix. */
const mask = "url(/hydrapet/demo/panda.webp) center / contain no-repeat";

function Panda({ layer, total, title, note }: { layer: number; total: number; title: string; note: string }) {
  const broken = layer !== total;
  return (
    <figure className="rounded-3xl bg-(--panel) p-6 sm:p-8">
      <div className="relative mx-auto aspect-[735/800] w-full max-w-60">
        <div className="absolute inset-0" style={{ mask, WebkitMask: mask }}>
          <div className="absolute inset-0 bg-[#143245]/15" />
          <div className="absolute inset-x-0 bottom-0 bg-[#6b3f1f]" style={{ height: `${layer}%` }} />
        </div>
        <div className="absolute -inset-x-3 border-t-3 border-dashed border-(--accent)" style={{ bottom: `${total}%` }} />
      </div>
      <figcaption className="mt-6">
        <b className="text-xl font-semibold">{title}</b>
        <span className="mt-1 block text-lg opacity-85">{note}</span>
        <span className="sr-only">{broken ? "The layer is twice as tall as the total." : "The layer matches the total."}</span>
      </figcaption>
    </figure>
  );
}

export function FillProof() {
  return (
    <div className="mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
      <Panda layer={50} total={25} title="As written" note="The coffee layer reaches 50%, twice the 25% total (dashed line)." />
      <Panda layer={25} total={25} title="As built" note="Coffee counts for half, so the layer and the total agree." />
    </div>
  );
}
