// Landsat 8/9 C2 L2 LST vs MODIS MOD11A1 (Terra, ~10:30 local) -- pre-monsoon (1 Mar - 27 May) composites, Nawalpur
var ROI = ee.Geometry.Polygon([[[83.9462,27.4642],[83.9377,27.451],[83.9179,27.4421],[83.8976,27.4376],[83.8912,27.4433],[83.8891,27.4539],[83.8919,27.4615],[83.8857,27.4641],[83.8876,27.4794],[83.8768,27.4895],[83.8928,27.4988],[83.8998,27.4986],[83.8892,27.5082],[83.8778,27.5102],[83.8845,27.5277],[83.8725,27.5411],[83.8573,27.5483],[83.8527,27.5588],[83.8493,27.5601],[83.8437,27.556],[83.8439,27.549],[83.8382,27.5448],[83.8394,27.5511],[83.8337,27.5655],[83.8436,27.5724],[83.8382,27.5856],[83.8236,27.5925],[83.8102,27.5885],[83.8115,27.5952],[83.8031,27.596],[83.792,27.6062],[83.8017,27.6117],[83.7994,27.6201],[83.8073,27.6207],[83.8031,27.6294],[83.8119,27.6353],[83.8086,27.6474],[83.8147,27.6531],[83.8119,27.6553],[83.8139,27.6622],[83.7853,27.6668],[83.7703,27.6664],[83.7648,27.661],[83.7603,27.6672],[83.7468,27.6666],[83.7272,27.6723],[83.7101,27.6589],[83.7054,27.662],[83.6974,27.6613],[83.7014,27.6762],[83.7067,27.6826],[83.6918,27.698],[83.6916,27.7076],[83.6848,27.718],[83.6791,27.7184],[83.6843,27.7207],[83.6972,27.7158],[83.7163,27.7155],[83.7306,27.7089],[83.7344,27.714],[83.7532,27.7208],[83.7844,27.7249],[83.8035,27.7211],[83.8225,27.7104],[83.827,27.7138],[83.8357,27.7138],[83.8483,27.7093],[83.8509,27.7118],[83.8466,27.7161],[83.8439,27.7303],[83.847,27.7348],[83.8776,27.733],[83.8788,27.7357],[83.8857,27.7348],[83.8908,27.73],[83.8985,27.7299],[83.9052,27.7305],[83.9066,27.7355],[83.9103,27.734],[83.9087,27.7313],[83.9262,27.7266],[83.9304,27.7341],[83.9526,27.7473],[83.992,27.749],[83.9964,27.7513],[83.9949,27.7613],[84.0016,27.7756],[84.0024,27.7884],[84.0145,27.801],[84.0222,27.8178],[84.0288,27.8204],[84.0271,27.8351],[84.0223,27.8407],[84.0246,27.8483],[84.0306,27.8562],[84.0375,27.8578],[84.0429,27.8559],[84.0419,27.85],[84.0495,27.8563],[84.0557,27.8489],[84.0704,27.8569],[84.0736,27.8648],[84.0808,27.8635],[84.0796,27.869],[84.0826,27.8697],[84.103,27.8662],[84.0978,27.8582],[84.1047,27.8548],[84.1113,27.8616],[84.1189,27.8506],[84.1233,27.8538],[84.1223,27.8597],[84.1288,27.859],[84.131,27.8527],[84.1228,27.8482],[84.1268,27.8455],[84.1453,27.8501],[84.1579,27.8481],[84.1583,27.8395],[84.1648,27.8414],[84.1647,27.8466],[84.1716,27.8455],[84.1754,27.8522],[84.1929,27.8464],[84.2043,27.8522],[84.2095,27.8492],[84.2081,27.842],[84.2116,27.8386],[84.214,27.8404],[84.2122,27.8442],[84.2157,27.8463],[84.2206,27.8458],[84.2276,27.8364],[84.2308,27.8402],[84.2298,27.8455],[84.2423,27.8464],[84.248,27.8452],[84.2548,27.8382],[84.268,27.8385],[84.2697,27.8323],[84.2747,27.8362],[84.2937,27.8376],[84.3022,27.8225],[84.3079,27.8186],[84.303,27.8151],[84.3039,27.809],[84.3002,27.8063],[84.3022,27.7922],[84.316,27.7852],[84.3205,27.7741],[84.3178,27.7631],[84.3241,27.7591],[84.3287,27.7477],[84.3354,27.749],[84.3421,27.7438],[84.346,27.751],[84.3539,27.7487],[84.3629,27.7534],[84.3691,27.7731],[84.3786,27.7788],[84.3943,27.7753],[84.4084,27.7616],[84.4208,27.7577],[84.42,27.749],[84.4263,27.7459],[84.4235,27.7429],[84.4329,27.713],[84.4316,27.7045],[84.3802,27.6811],[84.3673,27.6884],[84.3622,27.6981],[84.3524,27.7026],[84.3458,27.7021],[84.3275,27.6938],[84.3251,27.6863],[84.3161,27.6801],[84.2945,27.6681],[84.2731,27.6627],[84.26,27.6509],[84.2524,27.6539],[84.2088,27.6386],[84.1785,27.6189],[84.1374,27.5843],[84.1215,27.5562],[84.1168,27.5531],[84.1094,27.5515],[84.0767,27.5593],[84.0665,27.5511],[84.0527,27.5563],[84.0461,27.552],[84.0409,27.5403],[84.0333,27.537],[84.0204,27.5383],[84.0076,27.5446],[83.9874,27.5437],[83.9725,27.5504],[83.9598,27.5482],[83.9505,27.54],[83.9338,27.5452],[83.9256,27.5439],[83.9218,27.5404],[83.9209,27.5314],[83.9238,27.5183],[83.9277,27.5145],[83.9333,27.5128],[83.944,27.5155],[83.9551,27.5273],[83.967,27.523],[83.9715,27.5159],[83.9686,27.506],[83.9408,27.4913],[83.9462,27.4642]]]);
var YEARS = ee.List.sequence(2013, 2025);
function lsMask(img) {
  var qa = img.select('QA_PIXEL');
  var m = qa.bitwiseAnd(1<<1).eq(0).and(qa.bitwiseAnd(1<<3).eq(0)).and(qa.bitwiseAnd(1<<4).eq(0)).and(qa.bitwiseAnd(1<<5).eq(0));
  return img.updateMask(m);
}
function lsLST(img) {
  return img.select('ST_B10').multiply(0.00341802).add(149.0).subtract(273.15).rename('LST').copyProperties(img, ['system:time_start']);
}
function landsat(y) {
  var s = ee.Date.fromYMD(y,3,1), e = ee.Date.fromYMD(y,3,1).advance(88,'day');  // 1 Mar - 27 May
  var l8 = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2');
  var l9 = ee.ImageCollection('LANDSAT/LC09/C02/T1_L2');
  var col = ee.ImageCollection(ee.Algorithms.If(ee.Number(y).gte(2022), l8.merge(l9), l8))
    .filterBounds(ROI).filterDate(s, e).filter(ee.Filter.lt('CLOUD_COVER', 60)).map(lsMask).map(lsLST);
  return col.median().clip(ROI);
}
function modis(y) {
  var s = ee.Date.fromYMD(y,3,1), e = ee.Date.fromYMD(y,3,1).advance(88,'day');
  var col = ee.ImageCollection('MODIS/061/MOD11A1').filterDate(s, e)
    .map(function(i) { var qc = i.select('QC_Day'); var good = qc.bitwiseAnd(3).lte(1);   // LST produced, good or other quality
      return i.select('LST_Day_1km').updateMask(good).multiply(0.02).subtract(273.15).rename('MODIS').copyProperties(i, ['system:time_start']); });
  return col.median().clip(ROI);
}
var proj = ee.ImageCollection('MODIS/061/MOD11A1').first().select('LST_Day_1km').projection();
var res = ee.FeatureCollection(YEARS.map(function(yy) {
  var y = ee.Number(yy).toInt();
  var L = landsat(y), M = modis(y);
  var Lagg = L.setDefaultProjection(L.projection().atScale(30)).reduceResolution({reducer: ee.Reducer.mean(), maxPixels: 4096}).reproject(proj);
  var both = Lagg.addBands(M).updateMask(Lagg.mask().and(M.mask()));
  var stats = both.reduceRegion({reducer: ee.Reducer.pearsonsCorrelation().combine(ee.Reducer.mean(), '', true).combine(ee.Reducer.count(), '', true), geometry: ROI, scale: 1000, crs: proj, maxPixels: 1e9});
  var diff = both.select('LST').subtract(both.select('MODIS')).rename('d');
  var dst = diff.reduceRegion({reducer: ee.Reducer.mean().combine(ee.Reducer.stdDev(), '', true), geometry: ROI, scale: 1000, crs: proj, maxPixels: 1e9});
  var sq = diff.pow(2).rename('sq').reduceRegion({reducer: ee.Reducer.mean(), geometry: ROI, scale: 1000, crs: proj, maxPixels: 1e9});
  return ee.Feature(null, {year: y, n_pixels: stats.get('LST_count'), r: stats.get('correlation'), landsat_mean_C: stats.get('LST_mean'), modis_mean_C: stats.get('MODIS_mean'),
    bias_L_minus_M_C: dst.get('d_mean'), sd_diff: dst.get('d_stdDev'), rmse_C: ee.Number(sq.get('sq')).sqrt(),
    n_landsat_scenes: ee.ImageCollection('LANDSAT/LC08/C02/T1_L2').filterBounds(ROI).filterDate(ee.Date.fromYMD(y,3,1), ee.Date.fromYMD(y,3,1).advance(88,'day')).filter(ee.Filter.lt('CLOUD_COVER',60)).size()});
}));
var out = res.getInfo();
var lines = ['year,n_pix,r,landsat_mean,modis_mean,bias(L-M),sd_diff,rmse,n_L8_scenes'];
out.features.forEach(function(f) { var p=f.properties; function t(v){return (v===null||v===undefined)?'NA':Number(v).toFixed(3);}
  lines.push([p.year,p.n_pixels,t(p.r),t(p.landsat_mean_C),t(p.modis_mean_C),t(p.bias_L_minus_M_C),t(p.sd_diff),t(p.rmse_C),p.n_landsat_scenes].join(',')); });
print(lines.join('\n'));
