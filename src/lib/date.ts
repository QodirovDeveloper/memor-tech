/** Dates in the admin panel, always in the time of Uzbekistan: the server may stand in another country. */
const months = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const clock = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

const read = (time: number) => Object.fromEntries(clock.formatToParts(time).map((p) => [p.type, p.value]));

/** "Bugun, 14:20", "Kecha, 09:05", "12-dekabr, 18:40" */
export function when(iso: string, now: number) {
  const time = Date.parse(iso);
  const at = read(time);
  const day = (t: number) => {
    const { year, month, day } = read(t);
    return `${year}-${month}-${day}`;
  };
  const date = day(time);
  const name =
    date === day(now) ? "Bugun" : date === day(now - 86_400_000) ? "Kecha" : `${Number(at.day)}-${months[Number(at.month) - 1]}${at.year === read(now).year ? "" : ` ${at.year}`}`;
  return `${name}, ${at.hour}:${at.minute}`;
}
