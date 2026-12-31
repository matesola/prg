// Kdo na letišti je. z: žena, sat: oblečení, mal: úprava střihu na pracovní oděv
const m='young_caucasian_male',m2='middleage_caucasian_male',f='young_caucasian_female',f2='middleage_caucasian_female'
export const OSOBY={
 // personál
 bunda:{kuze:m2,vlasy:'short02',sat:['male_casualsuit05','shoes03'],telo:{age:.3,weight:.58},mal:'bunda'},
 vesta:{kuze:m,vlasy:'short04',sat:['male_casualsuit02','shoes03'],telo:{weight:.5},mal:'vesta'},
 tricko:{kuze:m,vlasy:'short01',sat:['male_casualsuit04','shoes03'],telo:{muscle:.62},mal:'tricko'},
 zena:{z:1,kuze:f,vlasy:'ponytail01',sat:['female_casualsuit01','shoes03'],telo:{},mal:'vestaz'},
 // cestující
 pan1:{kuze:m,vlasy:'short02',sat:['male_casualsuit05','shoes01']},
 pan2:{kuze:m2,vlasy:'culturalibre_hair_02',sat:['toigo_male_suit_3','shoes04'],telo:{age:.38,weight:.6}},
 pan3:{kuze:m,vlasy:'short01',sat:['male_casualsuit02','shoes05'],telo:{weight:.42}},
 pan4:{kuze:m2,vlasy:null,sat:['male_casualsuit03','shoes01'],telo:{age:.5,weight:.72}},
 pani1:{z:1,kuze:f,vlasy:'long01',sat:['female_casualsuit01','shoes05']},
 pani2:{z:1,kuze:f2,vlasy:'toigo_blunt_bob',sat:['toigo_female_suit_2','shoes04'],telo:{age:.35}},
 pani3:{z:1,kuze:f,vlasy:'rehmanpolanski_hair_bun_brown',sat:['dress_knee01','shoes04']},
 pani4:{z:1,kuze:f,vlasy:'bob02',sat:['female_elegantsuit01','shoes04'],telo:{age:.25}}}
