export const formatMoney = (amount: number) => `৳${amount.toLocaleString("en-US")}`;

export const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

// 0 and 24 are both midnight
export const formatHour = (hour: number) => `${hour % 12 || 12} ${hour % 24 < 12 ? "AM" : "PM"}`;

export const formatHours = (start: number, end: number) =>
  `${formatHour(start)} – ${formatHour(end)}`;

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

// The API sends a calendar date, so it is read and printed in UTC to never shift a day
export const formatDate = (date: string) => dateFormat.format(new Date(`${date}T00:00:00Z`));

// YYYY-MM-DD in the turfs' timezone, optionally some days ahead
export const todayInDhaka = (daysAhead = 0) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(
    Date.now() + daysAhead * 24 * 60 * 60 * 1000,
  );

const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Dhaka",
});

export const formatDateTime = (timestamp: string) => dateTimeFormat.format(new Date(timestamp));
