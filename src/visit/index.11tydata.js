import fs from "node:fs";

const pricing = JSON.parse(fs.readFileSync(new URL("../_data/pricing.json", import.meta.url), "utf8"));
const skiPass = pricing.visitorAndSupport.skiSeasonVisitorPass;
const skiPassText = `The Ski Season Visitor Pass gives you ${skiPass.classesIncluded.replace("Up to", "up to")} in ${skiPass.validity} for ${skiPass.displayPrice}. It runs ${skiPass.season}. It includes a reserved loaner gi and a welcome text from Sandy when you book.`;

export default {
  faqItems: [
    {
      question: "I train in the city. Can I drop in?",
      answerHtml: 'Yes. You are welcome here. <a href="sms:+19177368649?body=Hi%20Sandy%2C%20I%27d%20like%20to%20book%20a%20visit%21">Text us</a> before you come. We match you with a good partner.',
      answer: "Yes. You are welcome here. Text us before you come. We match you with a good partner.",
      open: true
    },
    {
      question: "New to BJJ? Can I come?",
      answer: "Yes. Your first visit is free. A coach guides you. You train with a calm partner. You move at your pace."
    },
    {
      question: "Can I come just once?",
      answer: "Yes. Book one class. Come back any time."
    },
    {
      question: "Do you have a gi I can borrow?",
      answer: "Yes. Borrow a gi for your visit at no charge. We hold a deposit until it is returned. We wash every gi after use. Ask us about sizes when you text to book."
    },
    {
      question: "What is the Ski Season Visitor Pass?",
      answer: skiPassText
    }
  ]
};
