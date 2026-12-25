const numberFormatter = new Intl.NumberFormat("fa-IR");
export const formatNumber = (value: number) => numberFormatter.format(value);
