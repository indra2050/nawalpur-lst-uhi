"""Step 1: stack annual indices, DEM/slope and municipality zones into one pixel table (results/tmp/pix.pkl).

Expected layout (relative to the repository root, see README):
  data/rasters/   Nawalpur_Indices_YYYY.tif, Nawalpur_DEM_Slope.tif, Nawalpur_ESA_WorldCover_2021.tif
  data/boundary/  Nawalpur.shp (fields: LOCAL, DISTRICT, TYPE)
  data/landcover/ lc2013.tif ... lc2022.tif (ICIMOD NLCMS)
Outputs are written to results/ (intermediate files to results/tmp/).
"""
import os
os.makedirs('results/tmp', exist_ok=True)
import os,numpy as np,pandas as pd,geopandas as gpd,rasterio,rasterio.warp,rasterio.features
B='data/rasters/'
gdf=gpd.read_file('data/boundary/Nawalpur.shp').set_crs(4326,allow_override=True)
with rasterio.open(B+'Nawalpur_Indices_2025.tif') as r: crs,tr,shape=r.crs,r.transform,(r.height,r.width)
muni=gdf[gdf.TYPE!='National Park'].to_crs(crs).reset_index(drop=True)
zone=rasterio.features.rasterize(((g,i) for i,g in enumerate(muni.geometry)),out_shape=shape,transform=tr,fill=-1,dtype='int16')
def al(b):
    out=np.empty(shape,np.float32)
    with rasterio.open(B+'Nawalpur_DEM_Slope.tif') as d:
        rasterio.warp.reproject(rasterio.band(d,b),out,src_transform=d.transform,src_crs=d.crs,dst_transform=tr,dst_crs=crs,resampling=rasterio.warp.Resampling.bilinear,dst_nodata=np.nan)
    return out
elev,slope=al(1),al(2)
names=['LST','NDVI','NDBI','MNDWI','BSI','NDISI','UTFVI']; dfs=[]
for y in range(2013,2026):
    with rasterio.open(B+f'Nawalpur_Indices_{y}.tif') as s: b=s.read(); nd=s.nodata
    v=zone>=0
    for i in range(b.shape[0]):
        v&=~np.isnan(b[i]); 
        if nd is not None: v&=(b[i]!=nd)
    v&=~np.isnan(elev)&~np.isnan(slope)
    r,c=np.where(v)
    d={'Year':np.full(len(r),y,np.int16),'row':r.astype(np.int32),'col':c.astype(np.int32),'zone':zone[r,c]}
    for i,n in enumerate(names[:2]+['NDBI']): d[n]=b[[0,1,2][i]][r,c]
    d['Elevation']=elev[r,c]; d['Slope']=slope[r,c]
    dfs.append(pd.DataFrame(d)); print(y,len(r))
df=pd.concat(dfs,ignore_index=True); print(len(df)); print(df.describe().T[['mean','min','max']])
df.to_pickle('results/tmp/pix.pkl')
