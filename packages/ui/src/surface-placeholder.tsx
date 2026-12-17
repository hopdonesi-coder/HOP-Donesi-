import { BrandMark } from "./brand-mark";

type SurfacePlaceholderProps = {
  context: string;
  title: string;
  description: string;
  nextStep: string;
};

export function SurfacePlaceholder({
  context,
  title,
  description,
  nextStep,
}: SurfacePlaceholderProps) {
  return (
    <main className="surface-placeholder">
      <section className="surface-placeholder__card">
        <BrandMark context={context} />
        <div className="surface-placeholder__eyebrow">HOP DONESI · DEVELOPMENT PREVIEW</div>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className="surface-placeholder__status">
          <span aria-hidden="true">✦</span>
          {nextStep}
        </div>
      </section>
    </main>
  );
}
