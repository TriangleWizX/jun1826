import fs from "node:fs";

const freeIntro = JSON.parse(fs.readFileSync(new URL("./_data/free-intro.json", import.meta.url), "utf8"));

export default {
  faqItems: [
    {
      question: "Where do I park?",
      answer: "See the directions page for current parking and entry details."
    },
    {
      question: "What should I wear for my first visit?",
      answer: freeIntro.publicCopy.clothing
    },
    {
      question: "What happens on my first visit?",
      answer: freeIntro.publicCopy.overview
    },
    {
      question: "Can parents watch youth classes?",
      answer: "A parent or guardian stays with a child or teen during the youth class."
    }
  ]
};
