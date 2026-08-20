export const formatMoney = (value: string | number): string => {
  const n = typeof value === "number" ? value : Number(value);
  if (Number.isNaN(n)) return "—";
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const formatSigned = (value: string | number): string => {
  const n = typeof value === "number" ? value : Number(value);
  if (Number.isNaN(n)) return "—";
  const sign = n > 0 ? "+" : "";
  return sign + formatMoney(n);
};
