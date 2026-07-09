const { MS_PER_DAY } = require("../config/constants");

function addDays(date, days) {
  return new Date(new Date(date).getTime() + days * MS_PER_DAY);
}

function daysRemaining(deadline, now = new Date()) {
  const diffMs = new Date(deadline).getTime() - new Date(now).getTime();
  return Math.max(0, Math.ceil(diffMs / MS_PER_DAY));
}

module.exports = { addDays, daysRemaining };
