import fs from "node:fs";

const freeIntro = JSON.parse(fs.readFileSync(new URL("../_data/free-intro.json", import.meta.url), "utf8"));

// Keep appointment facts and single-source FAQ items attached to the general first-visit contract.
export default {
  introVisit: freeIntro,
  faqItems: [
    {
      question: "What happens at the visit?",
      answer: freeIntro.publicCopy.visitFaqAnswer,
      open: true
    },
    {
      question: "What do I wear?",
      answer: freeIntro.publicCopy.clothing
    },
    {
      question: "Do I need to be in shape?",
      answer: "Start at your own pace. Tell Sandy if you need a break."
    },
    {
      question: "Need to change your visit?",
      answer: "Text Sandy to ask about another time."
    }
  ]
};
