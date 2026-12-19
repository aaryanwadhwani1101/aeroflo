/* Text for the About page that only the people behind AeroFlo can write.

   An empty string is a blank. Blanks are never shown to visitors: on your own computer (`npm run dev`) the About page
   marks each one with a reminder, and on the live site it is left out. Fill in facts only. Ask teammates before naming them. */
export const about = {
  /** Three to five sentences in your own words. What made you curious about airport disruptions? */
  whyIBuiltIt: "",
  /** What you personally designed, wrote or decided: at the hackathon, and since. One item per string. */
  myContributions: [] as string[],
  /** What your teammates did, agreed with them. */
  teamContributions: "",
  /** How you used AI tools: what you asked for, what you checked, what you changed or rejected. */
  howIUsedAi: "",
  /** The most useful thing you learned, in your own words. */
  whatILearned: "",
  /** Two awards are confirmed. Only the first event's name is known. */
  awards: [
    { event: "Hack The Nest 2026", award: "", date: "", link: "" },
    { event: "", award: "", date: "", link: "" },
  ],
  /** An address or profile link you are happy to publish, for example "https://github.com/you". */
  contact: "",
};
