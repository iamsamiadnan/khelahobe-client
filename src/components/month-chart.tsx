type Props = { data: { month: string; count: number }[] };

const width = 600;
const height = 160;

// A small area chart in plain SVG, so no chart library is needed
export function MonthChart({ data }: Props) {
  const highest = Math.max(1, ...data.map((point) => point.count));
  // Each point sits in the middle of its column, in line with the labels below
  const column = width / data.length;
  const points = data.map((point, index) => {
    const x = column * (index + 0.5);
    const y = height - (point.count / highest) * (height - 10);
    return `${x},${y}`;
  });
  const area = `${column / 2},${height} ${points.join(" ")} ${width - column / 2},${height}`;

  return (
    <figure className="rounded-lg border border-stone-200 bg-white p-4">
      <figcaption className="text-sm text-stone-600">Bookings per month</figcaption>
      <svg viewBox={`0 0 ${width} ${height}`} className="mt-3 w-full" aria-hidden>
        <polygon points={area} className="fill-emerald-100" />
        <polyline
          points={points.join(" ")}
          fill="none"
          strokeWidth="2"
          className="stroke-emerald-600"
        />
      </svg>
      <ul className="mt-1 flex text-center text-sm">
        {data.map((point) => (
          <li key={point.month} className="flex-1">
            <span className="block font-semibold tabular-nums">{point.count}</span>
            <span className="text-stone-600">{point.month}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
