/**************************************************************
 Nawalpur District LST-UHI Project
 Script: 04_esa_worldcover_export.js
 Purpose: Extract ESA WorldCover 2021 (v200) for the Nawalpur ROI
 (land-cover context and SUHI reference classes; not a multi-temporal
 classification).
 Author: Indra Kumar Subedi
***************************************************************/
var roi = ee.FeatureCollection('projects/YOUR_PROJECT/assets/Nawalpur');

Map.centerObject(roi, 10);
Map.addLayer(roi, {color: 'red'}, 'Nawalpur District ROI');

var worldcover = ee.ImageCollection('ESA/WorldCover/v200').first().clip(roi);
// Classes: 10 Tree cover | 20 Shrubland | 30 Grassland | 40 Cropland | 50 Built-up
// 60 Bare/sparse | 70 Snow/ice | 80 Water | 90 Herbaceous wetland | 95 Mangroves | 100 Moss/lichen
Map.addLayer(worldcover, {bands: ['Map']}, 'ESA WorldCover 2021');

var pixelAreaImage = ee.Image.pixelArea().divide(1e6); // km2 per pixel
var areaByClass = pixelAreaImage.addBands(worldcover.select('Map')).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'class'}),
  geometry: roi.geometry(), scale: 10, maxPixels: 1e10, bestEffort: true, tileScale: 4
});
print('Land cover area by class (km2):', areaByClass);

Export.image.toDrive({
  image: worldcover.select('Map').toByte(),
  description: 'Nawalpur_ESA_WorldCover_2021',
  fileNamePrefix: 'Nawalpur_ESA_WorldCover_2021',
  folder: 'Nawalpur_LST_UHI_Project',
  region: roi.geometry(),
  scale: 10,
  crs: 'EPSG:32645',
  maxPixels: 1e10
});
