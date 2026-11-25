// AutoDraft Official High-Quality Canvas Props & Accessories
// Extracted directly from AutoDraft Production App (https://assets.autodraft.kr/canvas-animations/props/)

const BASE_PROPS_CATEGORIES = [
  "All",
  "Blades & Tools",
  "Vehicles & Transport",
  "Nature & Forest",
  "Weapons & Firearms",
  "Accessories & Bags",
  "Lights & Lanterns",
  "Ancient & Stone Age",
  "Weapons & Swords",
  "General Props"
];

const BASE_ALL_PROPS = [
  {
    "id": "Axe_1",
    "name": "Axe  #1",
    "category": "Blades & Tools",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Axe_1.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Axe_1.png"
  },
  {
    "id": "Boat_1",
    "name": "Boat  #1",
    "category": "Vehicles & Transport",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Boat_1.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Boat_1.png"
  },
  {
    "id": "Boat_2",
    "name": "Boat  #2",
    "category": "Vehicles & Transport",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Boat_2.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Boat_2.png"
  },
  {
    "id": "Branches_1",
    "name": "Branches  #1",
    "category": "Nature & Forest",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Branches_1.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Branches_1.png"
  },
  {
    "id": "Branches_10",
    "name": "Branches  #10",
    "category": "Nature & Forest",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Branches_10.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Branches_10.png"
  },
  {
    "id": "Branches_11",
    "name": "Branches  #11",
    "category": "Nature & Forest",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Branches_11.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Branches_11.png"
  },
  {
    "id": "Branches_12",
    "name": "Branches  #12",
    "category": "Nature & Forest",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Branches_12.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Branches_12.png"
  },
  {
    "id": "Branches_13",
    "name": "Branches  #13",
    "category": "Nature & Forest",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Branches_13.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Branches_13.png"
  },
  {
    "id": "Branches_14",
    "name": "Branches  #14",
    "category": "Nature & Forest",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Branches_14.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Branches_14.png"
  },
  {
    "id": "Branches_2",
    "name": "Branches  #2",
    "category": "Nature & Forest",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Branches_2.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Branches_2.png"
  },
  {
    "id": "Branches_3",
    "name": "Branches  #3",
    "category": "Nature & Forest",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Branches_3.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Branches_3.png"
  },
  {
    "id": "Branches_4",
    "name": "Branches  #4",
    "category": "Nature & Forest",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Branches_4.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Branches_4.png"
  },
  {
    "id": "Branches_5",
    "name": "Branches  #5",
    "category": "Nature & Forest",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Branches_5.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Branches_5.png"
  },
  {
    "id": "Branches_6",
    "name": "Branches  #6",
    "category": "Nature & Forest",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Branches_6.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Branches_6.png"
  },
  {
    "id": "Branches_7",
    "name": "Branches  #7",
    "category": "Nature & Forest",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Branches_7.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Branches_7.png"
  },
  {
    "id": "Branches_8",
    "name": "Branches  #8",
    "category": "Nature & Forest",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Branches_8.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Branches_8.png"
  },
  {
    "id": "Branches_9",
    "name": "Branches  #9",
    "category": "Nature & Forest",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Branches_9.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Branches_9.png"
  },
  {
    "id": "Guns_1",
    "name": "Guns  #1",
    "category": "Weapons & Firearms",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Guns_1.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Guns_1.png"
  },
  {
    "id": "Guns_10",
    "name": "Guns  #10",
    "category": "Weapons & Firearms",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Guns_10.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Guns_10.png"
  },
  {
    "id": "Guns_2",
    "name": "Guns  #2",
    "category": "Weapons & Firearms",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Guns_2.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Guns_2.png"
  },
  {
    "id": "Guns_3",
    "name": "Guns  #3",
    "category": "Weapons & Firearms",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Guns_3.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Guns_3.png"
  },
  {
    "id": "Guns_4",
    "name": "Guns  #4",
    "category": "Weapons & Firearms",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Guns_4.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Guns_4.png"
  },
  {
    "id": "Guns_5",
    "name": "Guns  #5",
    "category": "Weapons & Firearms",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Guns_5.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Guns_5.png"
  },
  {
    "id": "Guns_6",
    "name": "Guns  #6",
    "category": "Weapons & Firearms",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Guns_6.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Guns_6.png"
  },
  {
    "id": "Guns_7",
    "name": "Guns  #7",
    "category": "Weapons & Firearms",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Guns_7.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Guns_7.png"
  },
  {
    "id": "Guns_8",
    "name": "Guns  #8",
    "category": "Weapons & Firearms",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Guns_8.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Guns_8.png"
  },
  {
    "id": "Guns_9",
    "name": "Guns  #9",
    "category": "Weapons & Firearms",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Guns_9.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Guns_9.png"
  },
  {
    "id": "Handbags_1",
    "name": "Handbags  #1",
    "category": "Accessories & Bags",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Handbags_1.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Handbags_1.png"
  },
  {
    "id": "Handbags_2",
    "name": "Handbags  #2",
    "category": "Accessories & Bags",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Handbags_2.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Handbags_2.png"
  },
  {
    "id": "Handbags_3",
    "name": "Handbags  #3",
    "category": "Accessories & Bags",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Handbags_3.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Handbags_3.png"
  },
  {
    "id": "Handbags_4",
    "name": "Handbags  #4",
    "category": "Accessories & Bags",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Handbags_4.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Handbags_4.png"
  },
  {
    "id": "Handbags_5",
    "name": "Handbags  #5",
    "category": "Accessories & Bags",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Handbags_5.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Handbags_5.png"
  },
  {
    "id": "Handbags_6",
    "name": "Handbags  #6",
    "category": "Accessories & Bags",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Handbags_6.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Handbags_6.png"
  },
  {
    "id": "Handbags_7",
    "name": "Handbags  #7",
    "category": "Accessories & Bags",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Handbags_7.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Handbags_7.png"
  },
  {
    "id": "Handbags_8",
    "name": "Handbags  #8",
    "category": "Accessories & Bags",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Handbags_8.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Handbags_8.png"
  },
  {
    "id": "Handbags_9",
    "name": "Handbags  #9",
    "category": "Accessories & Bags",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Handbags_9.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Handbags_9.png"
  },
  {
    "id": "Knifes_1",
    "name": "Knifes  #1",
    "category": "Blades & Tools",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Knifes_1.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Knifes_1.png"
  },
  {
    "id": "Knifes_10",
    "name": "Knifes  #10",
    "category": "Blades & Tools",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Knifes_10.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Knifes_10.png"
  },
  {
    "id": "Knifes_2",
    "name": "Knifes  #2",
    "category": "Blades & Tools",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Knifes_2.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Knifes_2.png"
  },
  {
    "id": "Knifes_3",
    "name": "Knifes  #3",
    "category": "Blades & Tools",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Knifes_3.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Knifes_3.png"
  },
  {
    "id": "Knifes_4",
    "name": "Knifes  #4",
    "category": "Blades & Tools",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Knifes_4.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Knifes_4.png"
  },
  {
    "id": "Knifes_5",
    "name": "Knifes  #5",
    "category": "Blades & Tools",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Knifes_5.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Knifes_5.png"
  },
  {
    "id": "Knifes_6",
    "name": "Knifes  #6",
    "category": "Blades & Tools",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Knifes_6.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Knifes_6.png"
  },
  {
    "id": "Knifes_7",
    "name": "Knifes  #7",
    "category": "Blades & Tools",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Knifes_7.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Knifes_7.png"
  },
  {
    "id": "Knifes_8",
    "name": "Knifes  #8",
    "category": "Blades & Tools",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Knifes_8.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Knifes_8.png"
  },
  {
    "id": "Knifes_9",
    "name": "Knifes  #9",
    "category": "Blades & Tools",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Knifes_9.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Knifes_9.png"
  },
  {
    "id": "Lantern_1",
    "name": "Lantern  #1",
    "category": "Lights & Lanterns",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Lantern_1.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Lantern_1.png"
  },
  {
    "id": "Lantern_2",
    "name": "Lantern  #2",
    "category": "Lights & Lanterns",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Lantern_2.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Lantern_2.png"
  },
  {
    "id": "Lantern_3",
    "name": "Lantern  #3",
    "category": "Lights & Lanterns",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Lantern_3.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Lantern_3.png"
  },
  {
    "id": "Lantern_4",
    "name": "Lantern  #4",
    "category": "Lights & Lanterns",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Lantern_4.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Lantern_4.png"
  },
  {
    "id": "Lantern_5",
    "name": "Lantern  #5",
    "category": "Lights & Lanterns",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Lantern_5.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Lantern_5.png"
  },
  {
    "id": "Lantern_6",
    "name": "Lantern  #6",
    "category": "Lights & Lanterns",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Lantern_6.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Lantern_6.png"
  },
  {
    "id": "Lantern_7",
    "name": "Lantern  #7",
    "category": "Lights & Lanterns",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Lantern_7.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Lantern_7.png"
  },
  {
    "id": "Lantern_8",
    "name": "Lantern  #8",
    "category": "Lights & Lanterns",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Lantern_8.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Lantern_8.png"
  },
  {
    "id": "Lantern_9",
    "name": "Lantern  #9",
    "category": "Lights & Lanterns",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Lantern_9.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Lantern_9.png"
  },
  {
    "id": "Stone_Age_Tools_1",
    "name": "Stone Age Tools  #1",
    "category": "Ancient & Stone Age",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_1.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_1.png"
  },
  {
    "id": "Stone_Age_Tools_10",
    "name": "Stone Age Tools  #10",
    "category": "Ancient & Stone Age",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_10.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_10.png"
  },
  {
    "id": "Stone_Age_Tools_11",
    "name": "Stone Age Tools  #11",
    "category": "Ancient & Stone Age",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_11.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_11.png"
  },
  {
    "id": "Stone_Age_Tools_12",
    "name": "Stone Age Tools  #12",
    "category": "Ancient & Stone Age",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_12.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_12.png"
  },
  {
    "id": "Stone_Age_Tools_13",
    "name": "Stone Age Tools  #13",
    "category": "Ancient & Stone Age",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_13.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_13.png"
  },
  {
    "id": "Stone_Age_Tools_14",
    "name": "Stone Age Tools  #14",
    "category": "Ancient & Stone Age",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_14.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_14.png"
  },
  {
    "id": "Stone_Age_Tools_15",
    "name": "Stone Age Tools  #15",
    "category": "Ancient & Stone Age",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_15.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_15.png"
  },
  {
    "id": "Stone_Age_Tools_16",
    "name": "Stone Age Tools  #16",
    "category": "Ancient & Stone Age",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_16.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_16.png"
  },
  {
    "id": "Stone_Age_Tools_2",
    "name": "Stone Age Tools  #2",
    "category": "Ancient & Stone Age",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_2.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_2.png"
  },
  {
    "id": "Stone_Age_Tools_3",
    "name": "Stone Age Tools  #3",
    "category": "Ancient & Stone Age",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_3.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_3.png"
  },
  {
    "id": "Stone_Age_Tools_4",
    "name": "Stone Age Tools  #4",
    "category": "Ancient & Stone Age",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_4.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_4.png"
  },
  {
    "id": "Stone_Age_Tools_5",
    "name": "Stone Age Tools  #5",
    "category": "Ancient & Stone Age",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_5.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_5.png"
  },
  {
    "id": "Stone_Age_Tools_6",
    "name": "Stone Age Tools  #6",
    "category": "Ancient & Stone Age",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_6.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_6.png"
  },
  {
    "id": "Stone_Age_Tools_7",
    "name": "Stone Age Tools  #7",
    "category": "Ancient & Stone Age",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_7.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_7.png"
  },
  {
    "id": "Stone_Age_Tools_8",
    "name": "Stone Age Tools  #8",
    "category": "Ancient & Stone Age",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_8.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_8.png"
  },
  {
    "id": "Stone_Age_Tools_9",
    "name": "Stone Age Tools  #9",
    "category": "Ancient & Stone Age",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_9.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Stone_Age_Tools_9.png"
  },
  {
    "id": "Swords_1",
    "name": "Swords  #1",
    "category": "Weapons & Swords",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Swords_1.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Swords_1.png"
  },
  {
    "id": "Swords_2",
    "name": "Swords  #2",
    "category": "Weapons & Swords",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Swords_2.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Swords_2.png"
  },
  {
    "id": "Swords_3",
    "name": "Swords  #3",
    "category": "Weapons & Swords",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Swords_3.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Swords_3.png"
  },
  {
    "id": "Swords_4",
    "name": "Swords  #4",
    "category": "Weapons & Swords",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Swords_4.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Swords_4.png"
  },
  {
    "id": "Swords_5",
    "name": "Swords  #5",
    "category": "Weapons & Swords",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Swords_5.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Swords_5.png"
  },
  {
    "id": "Swords_6",
    "name": "Swords  #6",
    "category": "Weapons & Swords",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Swords_6.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Swords_6.png"
  },
  {
    "id": "Swords_7",
    "name": "Swords  #7",
    "category": "Weapons & Swords",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Swords_7.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Swords_7.png"
  },
  {
    "id": "Swords_8",
    "name": "Swords  #8",
    "category": "Weapons & Swords",
    "url": "https://assets.autodraft.kr/canvas-animations/props/Swords_8.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/Swords_8.png"
  },
  {
    "id": "props_1",
    "name": "props  #1",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_1.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_1.png"
  },
  {
    "id": "props_2",
    "name": "props  #2",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_2.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_2.png"
  },
  {
    "id": "props_3",
    "name": "props  #3",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_3.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_3.png"
  },
  {
    "id": "props_4",
    "name": "props  #4",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_4.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_4.png"
  },
  {
    "id": "props_5",
    "name": "props  #5",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_5.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_5.png"
  },
  {
    "id": "props_6",
    "name": "props  #6",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_6.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_6.png"
  },
  {
    "id": "props_7",
    "name": "props  #7",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_7.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_7.png"
  },
  {
    "id": "props_8",
    "name": "props  #8",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_8.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_8.png"
  },
  {
    "id": "props_9",
    "name": "props  #9",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_9.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_9.png"
  },
  {
    "id": "props_10",
    "name": "props  #10",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_10.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_10.png"
  },
  {
    "id": "props_11",
    "name": "props  #11",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_11.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_11.png"
  },
  {
    "id": "props_12",
    "name": "props  #12",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_12.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_12.png"
  },
  {
    "id": "props_13",
    "name": "props  #13",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_13.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_13.png"
  },
  {
    "id": "props_14",
    "name": "props  #14",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_14.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_14.png"
  },
  {
    "id": "props_15",
    "name": "props  #15",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_15.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_15.png"
  },
  {
    "id": "props_16",
    "name": "props  #16",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_16.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_16.png"
  },
  {
    "id": "props_17",
    "name": "props  #17",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_17.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_17.png"
  },
  {
    "id": "props_18",
    "name": "props  #18",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_18.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_18.png"
  },
  {
    "id": "props_19",
    "name": "props  #19",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_19.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_19.png"
  },
  {
    "id": "props_20",
    "name": "props  #20",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_20.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_20.png"
  },
  {
    "id": "props_21",
    "name": "props  #21",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_21.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_21.png"
  },
  {
    "id": "props_22",
    "name": "props  #22",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_22.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_22.png"
  },
  {
    "id": "props_23",
    "name": "props  #23",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_23.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_23.png"
  },
  {
    "id": "props_24",
    "name": "props  #24",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_24.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_24.png"
  },
  {
    "id": "props_25",
    "name": "props  #25",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_25.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_25.png"
  },
  {
    "id": "props_26",
    "name": "props  #26",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_26.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_26.png"
  },
  {
    "id": "props_27",
    "name": "props  #27",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_27.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_27.png"
  },
  {
    "id": "props_28",
    "name": "props  #28",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_28.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_28.png"
  },
  {
    "id": "props_29",
    "name": "props  #29",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_29.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_29.png"
  },
  {
    "id": "props_30",
    "name": "props  #30",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_30.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_30.png"
  },
  {
    "id": "props_31",
    "name": "props  #31",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_31.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_31.png"
  },
  {
    "id": "props_32",
    "name": "props  #32",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_32.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_32.png"
  },
  {
    "id": "props_33",
    "name": "props  #33",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_33.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_33.png"
  },
  {
    "id": "props_34",
    "name": "props  #34",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_34.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_34.png"
  },
  {
    "id": "props_35",
    "name": "props  #35",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_35.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_35.png"
  },
  {
    "id": "props_36",
    "name": "props  #36",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_36.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_36.png"
  },
  {
    "id": "props_37",
    "name": "props  #37",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_37.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_37.png"
  },
  {
    "id": "props_38",
    "name": "props  #38",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_38.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_38.png"
  },
  {
    "id": "props_39",
    "name": "props  #39",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_39.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_39.png"
  },
  {
    "id": "props_40",
    "name": "props  #40",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_40.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_40.png"
  },
  {
    "id": "props_41",
    "name": "props  #41",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_41.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_41.png"
  },
  {
    "id": "props_42",
    "name": "props  #42",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_42.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_42.png"
  },
  {
    "id": "props_43",
    "name": "props  #43",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_43.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_43.png"
  },
  {
    "id": "props_44",
    "name": "props  #44",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_44.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_44.png"
  },
  {
    "id": "props_45",
    "name": "props  #45",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_45.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_45.png"
  },
  {
    "id": "props_46",
    "name": "props  #46",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_46.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_46.png"
  },
  {
    "id": "props_47",
    "name": "props  #47",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_47.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_47.png"
  },
  {
    "id": "props_48",
    "name": "props  #48",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_48.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_48.png"
  },
  {
    "id": "props_49",
    "name": "props  #49",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_49.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_49.png"
  },
  {
    "id": "props_50",
    "name": "props  #50",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_50.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_50.png"
  },
  {
    "id": "props_51",
    "name": "props  #51",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_51.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_51.png"
  },
  {
    "id": "props_52",
    "name": "props  #52",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_52.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_52.png"
  },
  {
    "id": "props_53",
    "name": "props  #53",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_53.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_53.png"
  },
  {
    "id": "props_54",
    "name": "props  #54",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_54.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_54.png"
  },
  {
    "id": "props_55",
    "name": "props  #55",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_55.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_55.png"
  },
  {
    "id": "props_56",
    "name": "props  #56",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_56.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_56.png"
  },
  {
    "id": "props_57",
    "name": "props  #57",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_57.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_57.png"
  },
  {
    "id": "props_58",
    "name": "props  #58",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_58.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_58.png"
  },
  {
    "id": "props_59",
    "name": "props  #59",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_59.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_59.png"
  },
  {
    "id": "props_60",
    "name": "props  #60",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_60.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_60.png"
  },
  {
    "id": "props_61",
    "name": "props  #61",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_61.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_61.png"
  },
  {
    "id": "props_62",
    "name": "props  #62",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_62.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_62.png"
  },
  {
    "id": "props_63",
    "name": "props  #63",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_63.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_63.png"
  },
  {
    "id": "props_64",
    "name": "props  #64",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_64.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_64.png"
  },
  {
    "id": "props_65",
    "name": "props  #65",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_65.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_65.png"
  },
  {
    "id": "props_66",
    "name": "props  #66",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_66.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_66.png"
  },
  {
    "id": "props_67",
    "name": "props  #67",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_67.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_67.png"
  },
  {
    "id": "props_68",
    "name": "props  #68",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_68.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_68.png"
  },
  {
    "id": "props_69",
    "name": "props  #69",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_69.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_69.png"
  },
  {
    "id": "props_70",
    "name": "props  #70",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_70.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_70.png"
  },
  {
    "id": "props_71",
    "name": "props  #71",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_71.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_71.png"
  },
  {
    "id": "props_72",
    "name": "props  #72",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_72.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_72.png"
  },
  {
    "id": "props_73",
    "name": "props  #73",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_73.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_73.png"
  },
  {
    "id": "props_74",
    "name": "props  #74",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_74.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_74.png"
  },
  {
    "id": "props_75",
    "name": "props  #75",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_75.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_75.png"
  },
  {
    "id": "props_76",
    "name": "props  #76",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_76.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_76.png"
  },
  {
    "id": "props_77",
    "name": "props  #77",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_77.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_77.png"
  },
  {
    "id": "props_78",
    "name": "props  #78",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_78.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_78.png"
  },
  {
    "id": "props_79",
    "name": "props  #79",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_79.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_79.png"
  },
  {
    "id": "props_80",
    "name": "props  #80",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_80.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_80.png"
  },
  {
    "id": "props_81",
    "name": "props  #81",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_81.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_81.png"
  },
  {
    "id": "props_82",
    "name": "props  #82",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_82.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_82.png"
  },
  {
    "id": "props_83",
    "name": "props  #83",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_83.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_83.png"
  },
  {
    "id": "props_84",
    "name": "props  #84",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_84.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_84.png"
  },
  {
    "id": "props_85",
    "name": "props  #85",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_85.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_85.png"
  },
  {
    "id": "props_86",
    "name": "props  #86",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_86.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_86.png"
  },
  {
    "id": "props_87",
    "name": "props  #87",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_87.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_87.png"
  },
  {
    "id": "props_88",
    "name": "props  #88",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_88.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_88.png"
  },
  {
    "id": "props_89",
    "name": "props  #89",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_89.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_89.png"
  },
  {
    "id": "props_90",
    "name": "props  #90",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_90.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_90.png"
  },
  {
    "id": "props_91",
    "name": "props  #91",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_91.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_91.png"
  },
  {
    "id": "props_92",
    "name": "props  #92",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_92.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_92.png"
  },
  {
    "id": "props_93",
    "name": "props  #93",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_93.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_93.png"
  },
  {
    "id": "props_94",
    "name": "props  #94",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_94.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_94.png"
  },
  {
    "id": "props_95",
    "name": "props  #95",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_95.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_95.png"
  },
  {
    "id": "props_96",
    "name": "props  #96",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_96.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_96.png"
  },
  {
    "id": "props_97",
    "name": "props  #97",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_97.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_97.png"
  },
  {
    "id": "props_98",
    "name": "props  #98",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_98.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_98.png"
  },
  {
    "id": "props_99",
    "name": "props  #99",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_99.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_99.png"
  },
  {
    "id": "props_100",
    "name": "props  #100",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_100.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_100.png"
  },
  {
    "id": "props_101",
    "name": "props  #101",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_101.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_101.png"
  },
  {
    "id": "props_102",
    "name": "props  #102",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_102.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_102.png"
  },
  {
    "id": "props_103",
    "name": "props  #103",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_103.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_103.png"
  },
  {
    "id": "props_104",
    "name": "props  #104",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_104.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_104.png"
  },
  {
    "id": "props_105",
    "name": "props  #105",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_105.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_105.png"
  },
  {
    "id": "props_106",
    "name": "props  #106",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_106.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_106.png"
  },
  {
    "id": "props_107",
    "name": "props  #107",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_107.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_107.png"
  },
  {
    "id": "props_108",
    "name": "props  #108",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_108.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_108.png"
  },
  {
    "id": "props_109",
    "name": "props  #109",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_109.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_109.png"
  },
  {
    "id": "props_110",
    "name": "props  #110",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_110.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_110.png"
  },
  {
    "id": "props_111",
    "name": "props  #111",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_111.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_111.png"
  },
  {
    "id": "props_112",
    "name": "props  #112",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_112.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_112.png"
  },
  {
    "id": "props_113",
    "name": "props  #113",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_113.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_113.png"
  },
  {
    "id": "props_114",
    "name": "props  #114",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_114.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_114.png"
  },
  {
    "id": "props_115",
    "name": "props  #115",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_115.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_115.png"
  },
  {
    "id": "props_116",
    "name": "props  #116",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_116.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_116.png"
  },
  {
    "id": "props_117",
    "name": "props  #117",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_117.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_117.png"
  },
  {
    "id": "props_118",
    "name": "props  #118",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_118.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_118.png"
  },
  {
    "id": "props_119",
    "name": "props  #119",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_119.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_119.png"
  },
  {
    "id": "props_120",
    "name": "props  #120",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_120.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_120.png"
  },
  {
    "id": "props_121",
    "name": "props  #121",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_121.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_121.png"
  },
  {
    "id": "props_122",
    "name": "props  #122",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_122.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_122.png"
  },
  {
    "id": "props_123",
    "name": "props  #123",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_123.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_123.png"
  },
  {
    "id": "props_124",
    "name": "props  #124",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_124.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_124.png"
  },
  {
    "id": "props_125",
    "name": "props  #125",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_125.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_125.png"
  },
  {
    "id": "props_126",
    "name": "props  #126",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_126.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_126.png"
  },
  {
    "id": "props_127",
    "name": "props  #127",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_127.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_127.png"
  },
  {
    "id": "props_128",
    "name": "props  #128",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_128.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_128.png"
  },
  {
    "id": "props_129",
    "name": "props  #129",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_129.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_129.png"
  },
  {
    "id": "props_130",
    "name": "props  #130",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_130.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_130.png"
  },
  {
    "id": "props_131",
    "name": "props  #131",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_131.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_131.png"
  },
  {
    "id": "props_132",
    "name": "props  #132",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_132.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_132.png"
  },
  {
    "id": "props_133",
    "name": "props  #133",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_133.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_133.png"
  },
  {
    "id": "props_134",
    "name": "props  #134",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_134.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_134.png"
  },
  {
    "id": "props_135",
    "name": "props  #135",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_135.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_135.png"
  },
  {
    "id": "props_136",
    "name": "props  #136",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_136.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_136.png"
  },
  {
    "id": "props_137",
    "name": "props  #137",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_137.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_137.png"
  },
  {
    "id": "props_138",
    "name": "props  #138",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_138.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_138.png"
  },
  {
    "id": "props_139",
    "name": "props  #139",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_139.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_139.png"
  },
  {
    "id": "props_140",
    "name": "props  #140",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_140.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_140.png"
  },
  {
    "id": "props_141",
    "name": "props  #141",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_141.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_141.png"
  },
  {
    "id": "props_142",
    "name": "props  #142",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_142.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_142.png"
  },
  {
    "id": "props_143",
    "name": "props  #143",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_143.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_143.png"
  },
  {
    "id": "props_144",
    "name": "props  #144",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_144.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_144.png"
  },
  {
    "id": "props_145",
    "name": "props  #145",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_145.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_145.png"
  },
  {
    "id": "props_146",
    "name": "props  #146",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_146.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_146.png"
  },
  {
    "id": "props_147",
    "name": "props  #147",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_147.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_147.png"
  },
  {
    "id": "props_148",
    "name": "props  #148",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_148.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_148.png"
  },
  {
    "id": "props_149",
    "name": "props  #149",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_149.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_149.png"
  },
  {
    "id": "props_150",
    "name": "props  #150",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_150.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_150.png"
  },
  {
    "id": "props_151",
    "name": "props  #151",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_151.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_151.png"
  },
  {
    "id": "props_152",
    "name": "props  #152",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_152.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_152.png"
  },
  {
    "id": "props_153",
    "name": "props  #153",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_153.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_153.png"
  },
  {
    "id": "props_154",
    "name": "props  #154",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_154.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_154.png"
  },
  {
    "id": "props_155",
    "name": "props  #155",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_155.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_155.png"
  },
  {
    "id": "props_156",
    "name": "props  #156",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_156.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_156.png"
  },
  {
    "id": "props_157",
    "name": "props  #157",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_157.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_157.png"
  },
  {
    "id": "props_158",
    "name": "props  #158",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_158.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_158.png"
  },
  {
    "id": "props_159",
    "name": "props  #159",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_159.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_159.png"
  },
  {
    "id": "props_160",
    "name": "props  #160",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_160.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_160.png"
  },
  {
    "id": "props_161",
    "name": "props  #161",
    "category": "General Props",
    "url": "https://assets.autodraft.kr/canvas-animations/props/props_161.png",
    "thumbnail": "https://assets.autodraft.kr/canvas-animations/props/props_161.png"
  }
];

export const ALL_PROPS = BASE_ALL_PROPS;

export const PROPS_CATEGORIES = BASE_PROPS_CATEGORIES;

