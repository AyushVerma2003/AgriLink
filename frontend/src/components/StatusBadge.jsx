const STYLES = {
  placed: 'bg-field-100 text-field-700',
  confirmed: 'bg-harvest-100 text-harvest-600',
  harvested: 'bg-harvest-100 text-harvest-600',
  shipped: 'bg-soil-100 text-soil-700',
  delivered: 'bg-field-200 text-field-800',
  cancelled: 'bg-red-100 text-red-600',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize whitespace-nowrap ${
        STYLES[status] || 'bg-field-100 text-field-600'
      }`}
    >
      {status}
    </span>
  );
}
