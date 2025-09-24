export type Journal = {
  id: string;
  title: string;
  date: string;
  imageUrl: string;
  imageHint: string;
};

export const journals: Journal[] = [
  {
    id: "1",
    title: "What MAHA’s new Making Children Healthy Again report says—and what it doesn’t",
    date: "20 September 2025",
    imageUrl: "https://picsum.photos/seed/bmj1/600/800",
    imageHint: "child doctor"
  },
  {
    id: "2",
    title: "War on health",
    date: "13 September 2025",
    imageUrl: "https://picsum.photos/seed/bmj2/600/800",
    imageHint: "war health"
  },
  {
    id: "3",
    title: "Unintended consequences of using ambient scribes in general practice",
    date: "6 September 2025",
    imageUrl: "https://picsum.photos/seed/bmj3/600/800",
    imageHint: "ambient scribes"
  },
  {
    id: "4",
    title: "Infertility: Assessing patients in primary care",
    date: "23 August 2025",
    imageUrl: "https://picsum.photos/seed/bmj4/600/800",
    imageHint: "infertility test"
  },
    {
    id: "5",
    title: "Another Journal",
    date: "16 August 2025",
    imageUrl: "https://picsum.photos/seed/bmj5/600/800",
    imageHint: "medical journal"
  }
];
