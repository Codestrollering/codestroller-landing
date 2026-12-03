// Draws a simple bouquet (stems + blooms) into each [data-c] element. Colours: petal, centre, light, leaf.
document.querySelectorAll('[data-c]').forEach(function (el, k) {
  var c = el.getAttribute('data-c').split(','), r = 0;
  var rnd = function () { r = (r * 9301 + 49297 + k * 7) % 233280; return r / 233280; };
  var s = '<svg class="flowers" viewBox="0 0 200 160" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="160" fill="' + c[2] + '"/>';
  for (var i = 0; i < 9; i++) s += '<path d="M100 160 Q ' + (70 + rnd() * 60) + ' 110 ' + (45 + rnd() * 110) + ' ' + (40 + rnd() * 40) + '" stroke="' + c[3] + '" stroke-width="3" fill="none"/>';
  for (var j = 0; j < 7; j++) s += '<ellipse cx="' + (40 + rnd() * 120) + '" cy="' + (60 + rnd() * 50) + '" rx="16" ry="9" fill="' + c[3] + '" transform="rotate(' + (rnd() * 180) + ' 100 90)" opacity=".8"/>';
  for (var m = 0; m < 11; m++) { var x = 50 + rnd() * 100, y = 30 + rnd() * 60, R = 13 + rnd() * 10;
    s += '<circle cx="' + x + '" cy="' + y + '" r="' + R + '" fill="' + c[0] + '"/><circle cx="' + x + '" cy="' + y + '" r="' + (R * .55) + '" fill="' + c[1] + '" opacity=".75"/><circle cx="' + x + '" cy="' + y + '" r="' + (R * .2) + '" fill="' + c[1] + '"/>'; }
  el.innerHTML = s + '</svg>';
});
