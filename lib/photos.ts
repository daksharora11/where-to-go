// Free-licence photos from Wikimedia Commons. Each entry names the file, the photographer and the licence, shown on the photo and on /credits.
// Generated from the Commons API. A place with no entry keeps its drawn picture.
export type Photo = { file: string; author: string; license: string };
export const PHOTOS: Record<string, Photo> = {
  'shop:yorkdale': { file: 'Yorkdale Shopping Centre.jpg', author: 'Rayson Ho (Raysonho at en.wikipedia)', license: 'Public domain' },
  'shop:square-one': { file: 'Square One Shopping Centre looking northwest, Mississauga 2026.jpg', author: 'Chicken4War', license: 'CC BY-SA 4.0' },
  'shop:vaughan-mills': { file: 'Vaughan Mills, Entrance 2 (54634951476).jpg', author: 'Glenn Samonte', license: 'CC BY 4.0' },
  'shop:bramalea': { file: 'Brampton ON Bramalea-City-Centre 2022-01-30.jpg', author: 'Milan Suvajac', license: 'CC BY-SA 4.0' },
  'shop:eaton': { file: 'CF Tornoto Eaton Centre 202205.jpg', author: 'Canmenwalker', license: 'CC BY 4.0' },
  'shop:tpo': { file: 'Toronto Premium Outlets.jpg', author: 'Transportfan70', license: 'CC0' },
  'loc:yorkdale': { file: 'Yorkdale Shopping Centre.jpg', author: 'Rayson Ho (Raysonho at en.wikipedia)', license: 'Public domain' },
  'loc:squareone': { file: 'Square One Shopping Centre looking northwest, Mississauga 2026.jpg', author: 'Chicken4War', license: 'CC BY-SA 4.0' },
  'loc:vaughanmills': { file: 'Vaughan Mills, Entrance 2 (54634951476).jpg', author: 'Glenn Samonte', license: 'CC BY 4.0' },
  'loc:bramalea': { file: 'Brampton ON Bramalea-City-Centre 2022-01-30.jpg', author: 'Milan Suvajac', license: 'CC BY-SA 4.0' },
  'loc:scarborough': { file: 'Toronto scarborough town centre balloons2.jpg', author: 'Raysonho @ Open Grid Scheduler / Grid Engine', license: 'Public domain' },
  'loc:kensington': { file: 'Kensington Market Toronto August 2017 01.jpg', author: 'Arild Vågen', license: 'CC BY-SA 4.0' },
  'loc:chinatown': { file: 'Chinatown Toronto August 2017 03.jpg', author: 'Arild Vågen', license: 'CC BY-SA 4.0' },
  'loc:queenwest': { file: 'Queen and Shaw, Toronto 2026.jpg', author: 'Chicken4War', license: 'CC BY-SA 4.0' },
  'loc:downtown': { file: 'Yonge-Dundas Square - 20200112 - 01.jpg', author: 'Sikander Iqbal', license: 'CC BY-SA 4.0' },
  'loc:oldtown': { file: 'St Lawrence Market, Toronto, West partial view 20170417 1.jpg', author: 'DXR', license: 'CC BY-SA 4.0' },
  'loc:distillery': { file: 'Distillery District, looking northeast 2026.jpg', author: 'Chicken4War', license: 'CC BY-SA 4.0' },
  'loc:yorkville': { file: 'Yorkville Ave 2022.jpg', author: 'Canmenwalker', license: 'CC BY 4.0' },
  'loc:annex': { file: 'Koreatown, Bloor Street, Toronto (2025-01-12) 05.jpg', author: 'Dillan Payne', license: 'CC BY-SA 2.0' },
  'loc:littleitaly': { file: 'College Street in Little Italy, Toronto, September 27 2025 (05).jpg', author: 'Dillan Payne', license: 'CC BY-SA 4.0' },
  'loc:church': { file: 'Church-Wellesley Village Sign - Toronto Ontario.jpg', author: 'Circa24', license: 'CC BY-SA 3.0' },
  'loc:danforth': { file: 'Greektown, Danforth Avenue, Toronto, Canada, May 2014 (14350410463).jpg', author: 'alljengi', license: 'CC BY-SA 2.0' },
  'loc:roncesvalles': { file: 'Roncesvalles Looking South.jpg', author: 'GTD Aquitaine', license: 'Public domain' },
  'loc:beaches': { file: 'Toronto Beach Boardwalk - panoramio.jpg', author: 'successandlifestyle', license: 'CC BY-SA 3.0' },
  'loc:harbourfront': { file: 'Toronto - ON - Toronto Harbourfront.jpg', author: 'Wladyslaw', license: 'CC BY-SA 3.0' },
  'loc:liberty': { file: 'Liberty Village, Toronto, June 18 2025.jpg', author: 'Dillan Payne', license: 'CC BY-SA 4.0' },
  'loc:streetsville': { file: 'StreetsvilleOntarioCanada.JPG', author: 'Mikerussell at English Wikipedia', license: 'CC BY-SA 3.0' },
  'loc:downtownbrampton': { file: 'Brampton Town Centre Main St 2021.jpg', author: 'Canmenwalker', license: 'CC BY 4.0' },
  'loc:northyork': { file: 'Mel Lastman Square (40565573280).jpg', author: 'Enoch Leung', license: 'CC BY-SA 2.0' },
  'loc:vmc': { file: 'Vaughan Metropolitan Centre August 2022.jpg', author: 'Andrepoiy', license: 'CC BY-SA 4.0' },
};
const enc = (f: string) => encodeURIComponent(f.replace(/ /g, '_'));
/** A resized copy served by Wikimedia. Use 500 for cards and 960 for large pictures. */
export const photoUrl = (p: Photo, width = 500) => `https://commons.wikimedia.org/wiki/Special:FilePath/${enc(p.file)}?width=${width}`;
export const photoPage = (p: Photo) => `https://commons.wikimedia.org/wiki/File:${enc(p.file)}`;
export const photoCredit = (p: Photo) => `${p.author}, ${p.license}`;
export const photoFor = (key: string): Photo | undefined => PHOTOS[key];
