// Cut-out product photos. All originals are CC BY 2.0 (via Open Images), so the
// credit list in the footer must stay as long as these files are used.
import cake from '../assets/photos/cake.webp'
import croissant from '../assets/photos/croissant.webp'
import cookie from '../assets/photos/cookie.webp'
import macaron from '../assets/photos/macaron.webp'
import donut from '../assets/photos/donut.webp'
import shiopan from '../assets/photos/shiopan.webp'
import wholewheat from '../assets/photos/wholewheat.webp'
import sourdough from '../assets/photos/sourdough.webp'
import baguette from '../assets/photos/baguette.webp'

const flickr = (path) => `https://www.flickr.com/photos/${path}`

export const PHOTOS = {
  cake: { src: cake, by: 'Marco Barisione', url: flickr('barisione/3585869314') },
  croissant: { src: croissant, by: 'Wenjie, Zhang', url: flickr('z_wenjie/5730494228') },
  cookie: { src: cookie, by: 'Arnold Gatilao', url: flickr('arndog/1300760162') },
  macaron: { src: macaron, by: 'K.Prarin Lekuthai', url: flickr('knothing/13903562329') },
  donut: { src: donut, by: 'David Berkowitz', url: flickr('davidberkowitz/16215749075') },
  shiopan: { src: shiopan, by: 'adri', url: flickr('frac/3120458646') },
  wholewheat: { src: wholewheat, by: 'poppet with a camera', url: flickr('infobunny/6823374137') },
  sourdough: { src: sourdough, by: 'Jarkko Laine', url: flickr('jarkkolaine/8184729493') },
  baguette: { src: baguette, by: 'Katie', url: flickr('61192399@N04/8624160279') },
}
