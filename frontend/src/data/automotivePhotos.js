const pexelsPhoto = (id, width = 1000) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`

export const automotivePhotos = {
  hero: pexelsPhoto(25492341, 1920),
  brakes: pexelsPhoto(3399938),
  mirrors: pexelsPhoto(461890),
  tyres: pexelsPhoto(6603957),
  painting: pexelsPhoto(40649187),
  protection: pexelsPhoto(37809565),
  seats: pexelsPhoto(9257577),
  accessories: pexelsPhoto(19499386),
  lighting: pexelsPhoto(33695403),
  other: pexelsPhoto(20131971),
  product: pexelsPhoto(19499386, 900),
}
