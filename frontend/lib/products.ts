export interface Product {
  id: string;
  name: string;
  brand: string;
  color: string;
  style: string;
  description: string;
  imageUrl: string;
  images?: { src: string; alt: string }[];
  priceCents: number;
  compareAtPriceCents?: number;
  isBestSelling: boolean;
}

export const sampleUkSizes = [
  { size: "3", available: true },
  { size: "3.5", available: true },
  { size: "4", available: true },
  { size: "4.5", available: false },
  { size: "5", available: false },
  { size: "5.5", available: false },
  { size: "6", available: false },
  { size: "6.5", available: true },
  { size: "7", available: true },
  { size: "7.5", available: true },
  { size: "8", available: true },
  { size: "8.5", available: true },
  { size: "9", available: true },
  { size: "9.5", available: false },
  { size: "10", available: true },
  { size: "10.5", available: true },
  { size: "11", available: true },
  { size: "12", available: true },
] as const;

const sampleTrouserWaistSizes = ["28", "30", "32", "34", "36", "38", "40"];
const sampleTrouserInseamSizes = ["30", "32", "34"];

export const sampleTrouserSizes = sampleTrouserWaistSizes.flatMap((waist) =>
  sampleTrouserInseamSizes.map((inseam) => ({
    size: `${waist}W x ${inseam}L`,
    available: true,
  })),
);

export const sampleTshirtSizes = [
  { size: "XS", available: true },
  { size: "S", available: true },
  { size: "M", available: true },
  { size: "L", available: true },
  { size: "XL", available: true },
  { size: "XXL", available: true },
  { size: "XXXL", available: true },
] as const;

export const sampleHoodieSizes = sampleTshirtSizes;
export const sampleJacketSizes = sampleTshirtSizes;

export const sampleHatSizes = [
  { size: "54 cm", available: true },
  { size: "56 cm", available: true },
  { size: "58 cm", available: true },
  { size: "60 cm", available: true },
  { size: "62 cm", available: true },
] as const;

export const sampleBeltSizes = [
  { size: "70 cm", available: true },
  { size: "75 cm", available: true },
  { size: "80 cm", available: true },
  { size: "85 cm", available: true },
  { size: "90 cm", available: true },
  { size: "95 cm", available: true },
  { size: "100 cm", available: true },
  { size: "105 cm", available: true },
  { size: "110 cm", available: true },
  { size: "115 cm", available: true },
  { size: "120 cm", available: true },
] as const;

export const sampleRingSizes = [
  { size: "US 5", available: true },
  { size: "US 5.5", available: true },
  { size: "US 6", available: true },
  { size: "US 6.5", available: true },
  { size: "US 7", available: true },
  { size: "US 7.5", available: true },
  { size: "US 8", available: true },
  { size: "US 8.5", available: true },
  { size: "US 9", available: true },
  { size: "US 9.5", available: true },
  { size: "US 10", available: true },
  { size: "US 10.5", available: true },
  { size: "US 11", available: true },
  { size: "US 11.5", available: true },
  { size: "US 12", available: true },
  { size: "US 12.5", available: true },
  { size: "US 13", available: true },
] as const;

export const sampleKidsClothingSizes = [
  { size: "2-3Y", available: true },
  { size: "3-4Y", available: true },
  { size: "4-5Y", available: true },
  { size: "5-6Y", available: true },
  { size: "6-7Y", available: true },
  { size: "7-8Y", available: true },
  { size: "8-9Y", available: true },
  { size: "9-10Y", available: true },
  { size: "10-11Y", available: true },
  { size: "11-12Y", available: true },
  { size: "12-13Y", available: true },
  { size: "13-14Y", available: true },
] as const;

export const sampleKidsUkShoeSizes = Array.from({ length: 28 }, (_, index) => ({
  size: String(index / 2),
  available: true,
}));

export const sampleAccessorySizes = [{ size: "One Size", available: true }] as const;
export const sampleStudSizes = sampleAccessorySizes;

export const sampleProducts: Product[] = [
  {
    id: "Air_Jordan_1_Low",
    name: "Air Jordan 1 Low",
    brand: "Nike",
    color: "Obsidian/Grey Fog/Pink Foam/Obsidian",
    style: "CW2288-151",
    description:
      "Inspired by the original that debuted in 1985, the Air Jordan 1 Low offers a clean, classic look that's familiar yet always fresh. With an iconic design that pairs perfectly with any 'fit, these kicks ensure you'll always be on point.",
    imageUrl: "/air.avif",
    images: [
      { src: "/air.avif", alt: "Air Jordan 1 Low side view" },
      { src: "/air-2.avif", alt: "Air Jordan 1 Low outsole" },
      { src: "/air-3.avif", alt: "Air Jordan 1 Low top view" },
      { src: "/air-4.avif", alt: "Air Jordan 1 Low stitch" },
    ],
    priceCents: 159900,
    compareAtPriceCents: 199900,
    isBestSelling: true,
  },
  {
    id: "Air_Jordan_1_Low_SE",
    name: "Air Jordan 1 Low SE",
    brand: "Nike",
    color: "Black/White/Light Orewood Brown/Team Red",
    style: "CW2288-111",
    description:
      "A basketball original with crisp leather, classic Nike Air cushioning and an easy-to-style low profile.",
    imageUrl: "/airj.avif",

    priceCents: 179900,
    compareAtPriceCents: 199900,
    isBestSelling: true,
  },

  {
    id: "NIKE_AIR_FORCE_1_07_LV8_CD",
    name: "Nike Airforce 1 '07 LV8 CD",
    brand: "Nike",
    color: "White / Black",
    style: "CW2284-111",
    description:
      "The radiance lives on in the Nike Air Force 1 Low '07, the b-ball icon that puts a fresh spin on what you know best: crisp leather, bold colours and the perfect amount of flash to make you shine. Water-repellent Cordura fabric makes these kicks your favourites on rainy days.",
    imageUrl: "/original.avif",
    priceCents: 179900,
    images: [
      { src: "/original.avif", alt: "Nike airforce 1 '07 LVB CD side view" },
      { src: "/originalsole.avif", alt: "Nike airforce 1 '07 LVB CD outsole" },
    ],
    compareAtPriceCents: 199900,
    isBestSelling: true,
  },
  {
    id: "Nike_Dunk_Low_Retro",
    name: "Nike Dunk Low Retro",
    brand: "Nike",
    color: "White / Grey",
    style: "IB4417-100",
    description:
      "Born on the basketball court, the Nike Dunk became a skateboarding favourite with its flat, grippy sole and timeless low-top shape.",
    imageUrl: "/nike.avif",
    images: [
      { src: "/nike.avif", alt: "Nike Dunk Low Retro side view" },
      { src: "/nikelo.avif", alt: "Nike Dunk Low Retro outsole" },
    ],
    priceCents: 189900,
    compareAtPriceCents: 199900,
    isBestSelling: true,
  },

  {
    id: "Adidas_Samba_OG",
    name: "Adidas Samba OG",
    brand: "Adidas",
    color: "White / Black",
    style: "B75806",
    description:
      "Born on the pitch, the Samba is a timeless icon of street style. This silhouette stays true to its legacy with a tasteful, low-profile, soft leather upper, suede overlays and gum sole, making it a staple in everyone's closet - on and off the pitch.",
    imageUrl: "/samba.avif",
    images: [
      { src: "/samba.avif", alt: "Adidas Samba OG outsole" },
      { src: "/samba2.avif", alt: "Adidas Samba OG side view" },
      { src: "/samba3.avif", alt: "Adidas Samba OG outsole" },
    ],
    priceCents: 169900,
    compareAtPriceCents: 189900,
    isBestSelling: true,
  },
  {
    id: "Nike_Air_Force_1",
    name: "Nike Air Force 1 '07",
    brand: "Nike",
    color: "White / Black",
    style: "CW2288-111",
    description:
      "A basketball original with crisp leather, classic Nike Air cushioning and an easy-to-style low profile.",
    imageUrl:
      "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80",

    priceCents: 179900,
    compareAtPriceCents: 199900,
    isBestSelling: true,
  },
  {
    id: "New_Balance_550",
    name: "New Balance 550",
    brand: "New Balance",
    color: "White / Green",
    style: "BB550",
    description:
      "Inspired by an original 1989 basketball design, the New Balance 550 pairs a clean court profile with everyday comfort.",
    imageUrl:
      "https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=800&q=80",
    priceCents: 199900,
    isBestSelling: false,
  },
  {
    id: "Nike_Air_Max_90",
    name: "Nike Air Max 90",
    brand: "Nike",
    color: "Black / Red",
    style: "CN8490-002",
    description:
      "A streetwear staple with visible Air cushioning and the bold lines of the original 1990 design.",
    imageUrl:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    priceCents: 209900,
    compareAtPriceCents: 239900,
    isBestSelling: true,
  },
  {
    id: "Adidas_Campus_00s",
    name: "Adidas Campus 00s",
    brand: "Adidas",
    color: "Grey / White",
    style: "HQ8708",
    description:
      "A skate-inspired take on the Campus, updated with a plush suede upper and an oversized, laid-back profile.",
    imageUrl:
      "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=800&q=80",
    priceCents: 159900,
    isBestSelling: false,
  },
];

export function getSampleProduct(productId: string) {
  const product = sampleProducts.find((item) => item.id === productId);
  if (!product) {
    throw new Error(`Cart contains unknown product "${productId}"`);
  }

  return product;
}
