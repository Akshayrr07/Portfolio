// Corner tick for spec-frame panels. The parent must be `relative`.
const Tick = ({ className = '' }) => (
  <span aria-hidden="true" className={`absolute w-3 h-3 border-border-strong ${className}`} />
);

// All four corners at once.
export const Ticks = () => (
  <>
    <Tick className="-top-px -left-px border-t-2 border-l-2" />
    <Tick className="-top-px -right-px border-t-2 border-r-2" />
    <Tick className="-bottom-px -left-px border-b-2 border-l-2" />
    <Tick className="-bottom-px -right-px border-b-2 border-r-2" />
  </>
);

export default Tick;
