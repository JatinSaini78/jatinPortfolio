import Link from "next/link";

export default function NotFound() {
  return (
    <section data-page="home" className="grid min-h-svh place-content-center bg-brand text-on-brand">
      <div className="wrap">
        <h1 className="display text-title">Nothing here to tap.</h1>
        <p className="mt-6 max-w-md text-lead">That page doesn&rsquo;t exist, or it moved.</p>
        <Link href="/" className="btn btn-ink mt-8">Back to the start</Link>
      </div>
    </section>
  );
}
