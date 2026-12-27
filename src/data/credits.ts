// Every photo on the site: where it is used, who took it and its licence. Shown at the foot of the About page.
export interface Credit {
  use: string;
  by: string;
  link: string;
  licence: 'Unsplash' | 'CC BY 2.0' | 'CC BY-SA 4.0';
  /** Unsplash only: where scripts/photos.mjs downloads the original. Wikimedia Commons originals are kept in art/photos. */
  raw?: string;
}

export const CREDITS: Record<string, Credit> = {
  "5dCl_1GBB7c": {
    "use": "Home hero (Rogan Josh)",
    "by": "LOLA AZIZADA",
    "link": "https://unsplash.com/photos/5dCl_1GBB7c",
    "raw": "https://images.unsplash.com/photo-1710091692253-a31df7ba2a6d?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0",
    "licence": "Unsplash"
  },
  "LxkWpGMEwlM": {
    "use": "Rogan Josh",
    "by": "LOLA AZIZADA",
    "link": "https://unsplash.com/photos/LxkWpGMEwlM",
    "raw": "https://images.unsplash.com/photo-1710091691780-c7eb0dc50cf8?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0",
    "licence": "Unsplash"
  },
  "cRoLdfhDeLc": {
    "use": "Surmai Tawa Fry",
    "by": "Ruthra Malai",
    "link": "https://unsplash.com/photos/cRoLdfhDeLc",
    "raw": "https://images.unsplash.com/photo-1626253836448-e2376678c191?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0",
    "licence": "Unsplash"
  },
  "oFCOwtVXp0A": {
    "use": "Kolambi Sukka",
    "by": "Krunal Prajapati",
    "link": "https://unsplash.com/photos/oFCOwtVXp0A",
    "raw": "https://images.unsplash.com/photo-1572161433471-d89cc79fc27c?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0",
    "licence": "Unsplash"
  },
  "PxFWjOBUqOg": {
    "use": "Chicken Chettinad",
    "by": "Anil Sharma",
    "link": "https://unsplash.com/photos/PxFWjOBUqOg",
    "raw": "https://images.unsplash.com/photo-1736239092568-21614c4b783f?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0",
    "licence": "Unsplash"
  },
  "YAfJ0LC-uNE": {
    "use": "Mutton Nihari",
    "by": "Rimsha Noor",
    "link": "https://unsplash.com/photos/YAfJ0LC-uNE",
    "raw": "https://images.unsplash.com/photo-1708782344071-c5382e27ef3e?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0",
    "licence": "Unsplash"
  },
  "EE6nlhmmhJo": {
    "use": "Subz Tehri",
    "by": "Zoshua Colah",
    "link": "https://unsplash.com/photos/EE6nlhmmhJo",
    "raw": "https://images.unsplash.com/photo-1789992252165-28c05878c442?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0",
    "licence": "Unsplash"
  },
  "Lsiv0oAIfFk": {
    "use": "Shorshe Maach",
    "by": "Abhik Paul",
    "link": "https://unsplash.com/photos/Lsiv0oAIfFk",
    "raw": "https://images.unsplash.com/photo-1654863404432-cac67587e25d?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0",
    "licence": "Unsplash"
  },
  "lG1tuTRSGAk": {
    "use": "Kosha Mangsho",
    "by": "Anil Sharma",
    "link": "https://unsplash.com/photos/lG1tuTRSGAk",
    "raw": "https://images.unsplash.com/photo-1736239092866-269c7590b1e6?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0",
    "licence": "Unsplash"
  },
  "mDXDRdqtnYI": {
    "use": "Dum Olav",
    "by": "Kalyani Akella",
    "link": "https://unsplash.com/photos/mDXDRdqtnYI",
    "raw": "https://images.unsplash.com/photo-1596560981701-bfadc91c47ce?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0",
    "licence": "Unsplash"
  },
  "Q_lbJP1NBoI": {
    "use": "Ghee Parotta",
    "by": "Hamza Dildar",
    "link": "https://unsplash.com/photos/Q_lbJP1NBoI",
    "raw": "https://images.unsplash.com/photo-1668357530437-72a12c660f94?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0",
    "licence": "Unsplash"
  },
  "0sz-sfC_ekc": {
    "use": "Masala Chaas",
    "by": "Mario Raj",
    "link": "https://unsplash.com/photos/0sz-sfC_ekc",
    "raw": "https://images.unsplash.com/photo-1630409346699-79481a79db52?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0",
    "licence": "Unsplash"
  },
  "wrW1mQTja7w": {
    "use": "Dining room (Home)",
    "by": "Dmitry Spravko",
    "link": "https://unsplash.com/photos/wrW1mQTja7w",
    "raw": "https://images.unsplash.com/photo-1631615535272-1106aa1b3854?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0",
    "licence": "Unsplash"
  },
  "4OcwZ7SwsJI": {
    "use": "Dining room (Reserve)",
    "by": "Joseph Sung",
    "link": "https://unsplash.com/photos/4OcwZ7SwsJI",
    "raw": "https://images.unsplash.com/photo-1765021097487-6da56c1ce412?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0",
    "licence": "Unsplash"
  },
  "rENB3sYrNA0": {
    "use": "Spice tin (About)",
    "by": "Omkar Mangalekar",
    "link": "https://unsplash.com/photos/rENB3sYrNA0",
    "raw": "https://images.unsplash.com/photo-1656497119922-068c6a5e1193?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0",
    "licence": "Unsplash"
  },
  "XXuVXLy5gHU": {
    "use": "Dark plaster backdrop",
    "by": "František G.",
    "link": "https://unsplash.com/photos/XXuVXLy5gHU",
    "raw": "https://images.unsplash.com/photo-1575722290270-626b0208df99?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0",
    "licence": "Unsplash"
  },
  "FaALWRtvyzw": {
    "use": "Akkha Masoor",
    "by": "kazim hussain",
    "link": "https://unsplash.com/photos/FaALWRtvyzw",
    "licence": "Unsplash",
    "raw": "https://images.unsplash.com/photo-1655785382092-4829c8d9c11a?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0"
  },
  "WjiqK-cr7uc": {
    "use": "Kokur Yakhni",
    "by": "Anil Sharma",
    "link": "https://unsplash.com/photos/WjiqK-cr7uc",
    "licence": "Unsplash",
    "raw": "https://images.unsplash.com/photo-1755090154797-2f1cbcc0c2a8?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0"
  },
  "84pFUCvEuL4": {
    "use": "Ringan no Olo",
    "by": "Adil Murshed",
    "link": "https://unsplash.com/photos/84pFUCvEuL4",
    "licence": "Unsplash",
    "raw": "https://images.unsplash.com/photo-1777613112774-1a64a2c2d337?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0"
  },
  "OE87GAgPG18": {
    "use": "Jowar Bhakri",
    "by": "Nilantha Sanjeewa",
    "link": "https://unsplash.com/photos/OE87GAgPG18",
    "licence": "Unsplash",
    "raw": "https://images.unsplash.com/photo-1619714604882-db1396d4a718?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0"
  },
  "qM8PlclZGg4": {
    "use": "Ambemohar Rice",
    "by": "Seiya Maeda",
    "link": "https://unsplash.com/photos/qM8PlclZGg4",
    "licence": "Unsplash",
    "raw": "https://images.unsplash.com/photo-1680137248876-6ad53db8caef?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0"
  },
  "kolhapur-plate": {
    "use": "Tambda Rassa Chicken and Pandhra Rassa",
    "by": "Nitinberlekar",
    "link": "https://commons.wikimedia.org/wiki/File:Tambda_Pandhara.jpg",
    "licence": "CC BY-SA 4.0"
  },
  "kaju-usal": {
    "use": "Kaju Usal",
    "by": "Prasadsovani",
    "link": "https://commons.wikimedia.org/wiki/File:Cashew_Curry.JPG",
    "licence": "CC BY-SA 4.0"
  },
  "sev-tameta": {
    "use": "Sev Tameta",
    "by": "Heenah",
    "link": "https://commons.wikimedia.org/wiki/File:Sev-tomato_nu_shaak.jpg",
    "licence": "CC BY-SA 4.0"
  },
  "lasaniya-batata": {
    "use": "Bharela Bateka",
    "by": "Nikitasorathia",
    "link": "https://commons.wikimedia.org/wiki/File:Bharela_bateka_01.jpg",
    "licence": "CC BY-SA 4.0"
  },
  "khamiri-roti": {
    "use": "Khamiri Roti",
    "by": "Lillottama",
    "link": "https://commons.wikimedia.org/wiki/File:Khameeri_Tandoori_Roti.jpg",
    "licence": "CC BY-SA 4.0"
  },
  "solkadhi": {
    "use": "Solkadhi",
    "by": "Kashmira3091",
    "link": "https://commons.wikimedia.org/wiki/File:Solkadhi.jpg",
    "licence": "CC BY-SA 4.0"
  },
  "kuzhi-paniyaram": {
    "use": "Kuzhi Paniyaram",
    "by": "Divya Kudua",
    "link": "https://commons.wikimedia.org/wiki/File:Kuzhi_Paniyaram_India.jpg",
    "licence": "CC BY 2.0"
  },
  "galouti-kebab": {
    "use": "Galouti Kebab",
    "by": "Cakeoverlord",
    "link": "https://commons.wikimedia.org/wiki/File:Galouti_Kebabs_cooked_on_a_tava.jpg",
    "licence": "CC BY-SA 4.0"
  },
  "mushroom-varuval": {
    "use": "Kaalan Milagu Varuval",
    "by": "Gowthydaas",
    "link": "https://commons.wikimedia.org/wiki/File:Ghee_Pepper_Mushroom_Fry.jpg",
    "licence": "CC BY-SA 4.0"
  },
  "cholar-dal": {
    "use": "Cholar Dal",
    "by": "Pkd2512",
    "link": "https://commons.wikimedia.org/wiki/File:Cholar_daal_-_Kolkata_-_West_Bengal.jpg",
    "licence": "CC BY-SA 4.0"
  },
  "shahi-tukda": {
    "use": "Shahi Tukda",
    "by": "Hartej.hundal",
    "link": "https://commons.wikimedia.org/wiki/File:Shahi_tukda_or_toast.JPG",
    "licence": "CC BY-SA 4.0"
  },
  "mishti-doi": {
    "use": "Mishti Doi",
    "by": "Amana Hossain",
    "link": "https://commons.wikimedia.org/wiki/File:%E0%A6%AC%E0%A6%BE%E0%A6%82%E0%A6%B2%E0%A6%BE_%E0%A6%AE%E0%A6%BF%E0%A6%B7%E0%A7%8D%E0%A6%9F%E0%A6%BF_%E0%A6%A6%E0%A6%87.jpg",
    "licence": "CC BY-SA 4.0"
  }
};
