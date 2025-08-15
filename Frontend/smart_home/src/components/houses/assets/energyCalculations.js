import moment from 'moment';

export const calcUptimeInSeconds = (lastTurnOn) => {
  if (!lastTurnOn) return 0;
  return moment().diff(moment(lastTurnOn), 'seconds');
};


export const calcEnergyUsedKWhNumber = (kw = 0, lastTurnOn) => {
  const uptimeSec = calcUptimeInSeconds(lastTurnOn);
  const kwh = (kw * (uptimeSec / 3600));
  return parseFloat(kwh.toFixed(3));
};

export const calcTotalCostNumber = (kwh, pricePerKwh = 0) => {
  const cost = kwh * pricePerKwh;
  return parseFloat(cost.toFixed(2));
};
