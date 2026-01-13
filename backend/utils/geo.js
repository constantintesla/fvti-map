/**
 * Утилиты для работы с геоданными
 */

/**
 * Вычисляет расстояние между двумя точками (формула гаверсинуса)
 * @param {number} lat1 - Широта первой точки
 * @param {number} lon1 - Долгота первой точки
 * @param {number} lat2 - Широта второй точки
 * @param {number} lon2 - Долгота второй точки
 * @returns {number} Расстояние в метрах
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Радиус Земли в метрах
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

/**
 * Проверяет, находится ли точка в радиусе от целевой точки
 * @param {number} pointLat - Широта проверяемой точки
 * @param {number} pointLng - Долгота проверяемой точки
 * @param {number} targetLat - Широта целевой точки
 * @param {number} targetLng - Долгота целевой точки
 * @param {number} radius - Радиус в метрах
 * @returns {boolean} true, если точка в радиусе
 */
function isPointInRadius(pointLat, pointLng, targetLat, targetLng, radius) {
  const distance = calculateDistance(pointLat, pointLng, targetLat, targetLng);
  return distance <= radius;
}

/**
 * Проверяет, находится ли точка внутри полигона (алгоритм ray casting)
 * @param {number} lat - Широта точки
 * @param {number} lng - Долгота точки
 * @param {Array} polygon - Массив координат полигона [[lat, lng], ...]
 * @returns {boolean} true, если точка внутри полигона
 */
function isPointInPolygon(lat, lng, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersect = ((yi > lng) !== (yj > lng)) &&
      (lat < (xj - xi) * (lng - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

module.exports = {
  calculateDistance,
  isPointInRadius,
  isPointInPolygon
};
