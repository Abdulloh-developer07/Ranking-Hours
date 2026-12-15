/* Ranking Hours v147 — no pre-filled ratings, tracking, storage or network calls. */
(function () {
  'use strict';
  function text(tag, className, value) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = value;
    return node;
  }
  function init(root) {
    var optionCount = Number(root.getAttribute('data-option-count'));
    var tableRows = Array.prototype.slice.call(root.querySelectorAll('[data-rh-matrix-row]'));
    var calculate = root.querySelector('.rh-matrix-calculate');
    var reset = root.querySelector('.rh-matrix-reset');
    var result = root.querySelector('.rh-decision-matrix__result');
    var labels = Array.prototype.slice.call(root.querySelectorAll('thead th')).slice(3).map(function (th) {
      return th.textContent.trim();
    });
    if (!Number.isInteger(optionCount) || optionCount < 2 || optionCount > 3 || labels.length !== optionCount || !calculate || !reset || !result) {
      if (result) result.textContent = 'This scorecard could not be initialized. Use the checklist in the guide instead.';
      return;
    }
    function clearResult(message) {
      result.replaceChildren(text('p', '', message));
    }
    calculate.addEventListener('click', function () {
      var weighted = new Array(optionCount).fill(0);
      var weightTotals = new Array(optionCount).fill(0);
      var included = 0;
      var excluded = 0;
      var factorNames = [];
      tableRows.forEach(function (row) {
        var weightControl = row.querySelector('.rh-matrix-weight');
        var scoreControls = Array.prototype.slice.call(row.querySelectorAll('.rh-matrix-score'));
        var scores = scoreControls.map(function (control) {
          var value = control.value === '' ? NaN : Number(control.value);
          return Number.isInteger(value) && value >= 1 && value <= 5 ? value : NaN;
        });
        var weight = Number(weightControl && weightControl.value);
        var complete = Number.isInteger(weight) && weight >= 1 && weight <= 5 && scores.length === optionCount && scores.every(Number.isFinite);
        if (!complete) {
          excluded += 1;
          return;
        }
        included += 1;
        factorNames.push(row.querySelector('th[scope="row"]').textContent.trim());
        scores.forEach(function (score, index) {
          weighted[index] += score * weight;
          weightTotals[index] += weight;
        });
      });
      if (!included) {
        clearResult('No complete factors yet. Give every option a 1–5 fit score for at least one factor. If evidence is missing, leave that factor unassessed rather than guessing.');
        return;
      }
      var averages = weighted.map(function (sum, index) { return sum / weightTotals[index]; });
      var ranked = averages.map(function (value, index) { return {label: labels[index], value: value}; }).sort(function (a,b) { return b.value - a.value; });
      var lead = ranked[0].value - ranked[1].value;
      var interpretation;
      if (included === 1) {
        interpretation = 'Only one factor is complete. Treat this as a narrow comparison, not an overall result; assess more relevant factors when you have enough evidence.';
      } else if (lead < 0.15) {
        interpretation = 'Your entries produce a near tie. The factors you rated do not separate the options clearly.';
      } else {
        interpretation = ranked[0].label + ' has the higher weighted fit score on the priorities and ratings you entered. This is your assessment—not a universal winner or a Ranking Hours test result.';
      }
      var p = text('p', '', interpretation);
      var list = document.createElement('ul');
      ranked.forEach(function (item) {
        var li = text('li', '', item.label + ': ' + item.value.toFixed(2) + ' / 5');
        list.appendChild(li);
      });
      var detail = text('p', '', included + ' complete factor(s) included; ' + excluded + ' factor(s) left out because at least one option was not assessed.');
      result.replaceChildren(p, list, detail);
    });
    reset.addEventListener('click', function () {
      root.querySelectorAll('.rh-matrix-score').forEach(function (control) { control.value = ''; });
      root.querySelectorAll('.rh-matrix-weight').forEach(function (control) { control.value = '3'; });
      clearResult('Scores cleared. Add your own ratings when you are ready; no values are saved.');
    });
  }
  function start() {
    document.querySelectorAll('[data-rh-decision-matrix]').forEach(init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
