const globe = document.querySelector('.globe-canvas');
const globeToggle = document.querySelector('.globe-toggle');

if (globe) {
  const context = globe.getContext('2d');
  if (context) {
    const radians = Math.PI / 180;
    const latitude = 13 * radians;
    const centreLatitude = 17 * radians;
    const globeMotion = matchMedia('(prefers-reduced-motion: no-preference)');

    // Land coordinates are sampled from Natural Earth's public domain 1:110m land polygons.
    fetch('./assets/land-dots.json').then(response => response.json()).then(dots => {
      let side = 0;
      let longitudeCentre = 62;
      let visible = false;
      let rotationEnabled = globeMotion.matches;
      let frame;
      let previous = 0;
      let paint;
      const points = dots.map(([longitude, lat]) => [
        longitude * radians, Math.cos(lat * radians), Math.sin(lat * radians),
      ]);
      const grid = [];
      for (let lon = -180; lon < 180; lon += 3) {
        for (let lat = -75; lat <= 75; lat += 3) {
          if (lon % 30 && lat % 15) continue;
          grid.push([lon * radians, Math.cos(lat * radians), Math.sin(lat * radians)]);
        }
      }

      function applyPalette() {
        const style = getComputedStyle(document.documentElement);
        paint = Object.fromEntries(['high', 'low', 'dot', 'grid', 'rim', 'marker'].map(key =>
          [key, style.getPropertyValue(`--globe-${key}`).trim()]
        ));
        draw();
      }

      function point(longitude, cosLat, sinLat, centre, radius) {
        const delta = longitude - longitudeCentre * radians;
        const cosDelta = Math.cos(delta);
        const sinCentre = Math.sin(centreLatitude);
        const cosCentre = Math.cos(centreLatitude);
        const front = sinCentre * sinLat + cosCentre * cosLat * cosDelta;
        if (front <= 0) return null;
        return [
          centre + radius * cosLat * Math.sin(delta),
          centre - radius * (cosCentre * sinLat - sinCentre * cosLat * cosDelta),
          front,
        ];
      }

      function draw() {
        if (!side) return;
        const centre = side / 2;
        const radius = side * .455;
        context.clearRect(0, 0, side, side);
        const light = context.createRadialGradient(centre * .79, centre * .73, 0, centre, centre, radius);
        light.addColorStop(0, paint.high);
        light.addColorStop(1, paint.low);
        context.fillStyle = light;
        context.beginPath();
        context.arc(centre, centre, radius, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = paint.rim;
        context.lineWidth = .7;
        context.stroke();

        context.fillStyle = paint.grid;
        for (const coordinates of grid) {
          const location = point(...coordinates, centre, radius);
          if (!location) continue;
          const [x, y, front] = location;
          context.globalAlpha = front * .29;
          context.fillRect(x, y, .8, .8);
        }

        context.fillStyle = paint.dot;
        for (const coordinates of points) {
          const location = point(...coordinates, centre, radius);
          if (!location) continue;
          const [x, y, front] = location;
          const size = Math.max(.75, side * .0032) * (.65 + .35 * front);
          context.globalAlpha = .19 + .52 * front;
          context.fillRect(x, y, size, size);
        }

        context.globalAlpha = 1;
        const markerPosition = point(77.6 * radians, Math.cos(latitude), Math.sin(latitude), centre, radius);
        if (!markerPosition) return;
        const [x, y] = markerPosition;
        const marker = Math.max(3.4, side * .008);
        context.fillStyle = paint.marker;
        context.beginPath();
        context.arc(x, y, marker, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = paint.rim;
        context.beginPath();
        context.arc(x, y, marker * 2.2, 0, Math.PI * 2);
        context.stroke();
        const direction = x < side * .68 ? 1 : -1;
        const lineEnd = x + direction * side * .14;
        context.beginPath();
        context.moveTo(x + direction * marker * 2.2, y);
        context.lineTo(lineEnd, y);
        context.stroke();
        context.font = `500 ${Math.max(11, side * .024)}px Helvetica, Arial, sans-serif`;
        context.textAlign = direction === 1 ? 'left' : 'right';
        context.fillText('Bangalore', lineEnd + direction * 5, y + 4);
      }

      function resize() {
        side = globe.clientWidth;
        if (!side) return;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        globe.width = Math.round(side * ratio);
        globe.height = Math.round(side * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        draw();
      }

      function animate(time) {
        if (!visible || !rotationEnabled) {
          frame = undefined;
          previous = 0;
          return;
        }
        if (!previous) previous = time;
        const elapsed = time - previous;
        if (elapsed >= 32) {
          longitudeCentre = (longitudeCentre + Math.min(65, elapsed) * .00375) % 360;
          previous = time;
          draw();
        }
        frame = requestAnimationFrame(animate);
      }

      function updateMotion() {
        globeToggle.textContent = rotationEnabled ? 'Pause globe' : 'Rotate globe';
        if (visible && rotationEnabled && frame === undefined) frame = requestAnimationFrame(animate);
      }

      globeToggle.hidden = false;
      globeToggle.addEventListener('click', () => {
        rotationEnabled = !rotationEnabled;
        updateMotion();
      });
      globeMotion.addEventListener('change', () => {
        rotationEnabled = globeMotion.matches;
        updateMotion();
      });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          updateMotion();
        }, { threshold: .1 }).observe(globe);
      } else {
        visible = true;
        updateMotion();
      }

      applyPalette();
      document.addEventListener('site-themechange', applyPalette);
      if ('ResizeObserver' in window) new ResizeObserver(resize).observe(globe);
      else window.addEventListener('resize', resize);
      resize();
    }).catch(() => {
      globe.hidden = true;
    });
  }
}
