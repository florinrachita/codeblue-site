import type { Vital } from "@/lib/data";

export default function VitalTiles({ items }: { items: Vital[] }) {
  return (
    <dl className="vitals">
      {items.map((item) => (
        <div key={item.label} className={`tile tile--${item.tone}`}>
          <dt className="tile__label">{item.label}</dt>
          <dd className="tile__value">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
