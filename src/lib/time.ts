function withinWindowET(timeHHMM: string, windows: [string,string][]) {
  // timeHHMM "HH:MM"
  const [h,m] = timeHHMM.split(":").map(Number);
  const minutes = h!*60+m!;
  return windows.some(([a,b]) => {
    const [ha,ma] = a.split(":").map(Number); const [hb,mb] = b.split(":").map(Number);
    const A = ha!*60+ma!, B = hb!*60+mb!;
    return minutes >= A && minutes <= B;
  });
}
export { withinWindowET };
