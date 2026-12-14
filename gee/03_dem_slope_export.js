/**************************************************************
 Nawalpur District LST-UHI Project
 Script: 03_dem_slope_export.js
 Purpose: Export elevation and slope (SRTM 30 m), a time-invariant layer.
 Author: Indra Kumar Subedi
***************************************************************/
var roi = ee.FeatureCollection('projects/YOUR_PROJECT/assets/Nawalpur');

var dem = ee.Image('USGS/SRTMGL1_003').clip(roi);
var elevation = dem.rename('Elevation');
var slope = ee.Terrain.slope(dem).rename('Slope');
var terrain = elevation.addBands(slope);

Map.centerObject(roi, 10);
Map.addLayer(elevation, {min: 100, max: 1500, palette: ['green', 'yellow', 'brown']}, 'Elevation');
Map.addLayer(slope, {min: 0, max: 45, palette: ['white', 'red']}, 'Slope');

Export.image.toDrive({
  image: terrain.toFloat(),
  description: 'Nawalpur_DEM_Slope',
  fileNamePrefix: 'Nawalpur_DEM_Slope',
  folder: 'Nawalpur_LST_UHI_Project',
  region: roi.geometry(),
  scale: 30,
  crs: 'EPSG:32645',
  maxPixels: 1e10
});
