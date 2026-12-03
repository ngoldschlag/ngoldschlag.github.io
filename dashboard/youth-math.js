/*
  youth-math.js: the youth dashboard's arithmetic, shared by the page (youth.html) and the
  Node check (test_youth_math.js). Definitions: records/plans/2026-12-02_youth-labor-dashboard.md,
  Methods section, items 8-10.

  Series are arrays aligned to the JSON's full calendar of months; a month the CPS did not
  collect is null.
*/
(function (root) {
  'use strict';

  // Trailing mean of the w months ending at i, over the months present (Stata tssmooth ma,
  // window(w-1 1)): a window spanning one missing month averages w-1 values. Months before a
  // full window exists (i < w-1) are null, so a series never starts on a partial average.
  function avgWin(arr, i, w) {
    if (i < w - 1) return null;
    var s = 0, n = 0;
    for (var j = i - w + 1; j <= i; j++) if (arr[j] != null) { s += arr[j]; n++; }
    return n ? s / n : null;
  }

  function smooth(arr, w) {
    return arr.map(function (_, i) { return avgWin(arr, i, w); });
  }

  // Mean of a (smoothed) series over the months from..to inclusive ("YYYY-MM"), skipping nulls.
  function baseValue(series, dates, from, to) {
    var s = 0, n = 0;
    for (var i = 0; i < dates.length; i++) {
      if (dates[i] >= from && dates[i] <= to && series[i] != null) { s += series[i]; n++; }
    }
    return n ? s / n : NaN;
  }

  // mode 'rate' returns the series; 'index' is 100 x value / base; 'change' is value - base (p.p.).
  function transform(series, base, mode) {
    if (mode === 'rate') return series.slice();
    return series.map(function (v) {
      if (v == null) return null;
      return mode === 'index' ? 100 * v / base : v - base;
    });
  }

  var api = { avgWin: avgWin, smooth: smooth, baseValue: baseValue, transform: transform };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.YouthMath = api;
})(this);
