const commons='https://commons.wikimedia.org/wiki/File:';
const nasa='https://www.nasa.gov/nasa-brand-center/images-and-media/';
const cc='https://creativecommons.org/';

export const photos={
  starship:{
    path:'./media/starship.jpg', title:'Starship · Flight 11', credit:'Shujianyang',
    source:commons+'Starship_lifted_off_from_Starbase_during_flight_test_11.jpg',
    licence:'CC BY-SA 4.0', terms:cc+'licenses/by-sa/4.0/'
  },
  'falcon-9':{
    path:'./media/falcon-9.jpg', title:'Falcon 9 · Crew-1', credit:'NASA / Tony Gray & Kevin O’Connell',
    source:'https://www.flickr.com/photos/nasakennedy/50614814632/',
    licence:'NASA Media Usage Guidelines', terms:nasa
  },
  'new-glenn':{
    path:'./media/new-glenn.jpg', title:'New Glenn · NG-1', credit:'U.S. Space Force / Senior Airman Samuel Becker',
    source:'https://www.dvidshub.net/image/8832113/new-glenn-launch-signals-new-era-space-launch-complex-36',
    licence:'Public Domain', terms:'https://www.dvidshub.net/about/copyright'
  },
  'new-shepard':{
    path:'./media/new-shepard.jpg', title:'New Shepard · EAA AirVenture 2017', credit:'ThePenultimateOne',
    source:commons+'New_Shephard_-_Upright_View.jpg',
    licence:'CC BY-SA 4.0', terms:cc+'licenses/by-sa/4.0/'
  }
};

export const starshipClips={
  stack:{
    path:'./media/starship-liftoff.mp4', poster:'./media/starship-liftoff.jpg',
    title:'Starship IFT-3 Liftoff', credit:'jackyuan08',
    source:commons+'Starship_IFT-3_Liftoff.webm',
    licence:'CC BY 3.0', terms:cc+'licenses/by/3.0/'
  },
  booster:{
    path:'./media/booster-catch.mp4', poster:'./media/booster-catch.jpg',
    title:'Space X Starship Flight 5 Booster Landing', credit:'TimBunning1',
    source:commons+'Space_X_Starship_Flight_5_Booster_Landing.webm',
    licence:'CC0 1.0', terms:cc+'publicdomain/zero/1.0/'
  }
};
