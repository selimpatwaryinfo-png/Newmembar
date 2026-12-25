// lib/guide.ts-এর ইংরেজি অনুবাদ
import type { Guide } from "./guide";

export const guideEn: Guide = {
  title: "Voter Awareness and Election Guide",
  tagline: "Your vote, your right. Vote with awareness.",
  intro: "The awareness of every voter is vital to ensure a free, fair, neutral and peaceful election. Besides casting a vote, every citizen should follow certain responsibilities and precautions on election day.",
  sections: [
    { title: "Before going to the polling centre", icon: "calendar", items: [
      "Confirm your polling centre, your voter number and your name on the voter list.",
      "Find out the voting hours and arrive at the polling centre on time.",
      "Carry the necessary identity documents.",
      "Before voting, be sure of the candidates' names, identities and symbols.",
      "Collect the information you need about your polling centre in advance.",
    ] },
    { title: "When entering the polling centre", icon: "users", items: [
      "Keep order in the polling centre and follow the instructions of the officials on duty.",
      "Stand in the assigned line and wait for your turn to vote.",
      "Cast your own vote yourself. Do not let anyone else cast it for you.",
      "Do not vote using another person's identity or cast a false vote.",
      "Do not create any disorder, threat or conflict in the polling centre.",
    ] },
    { title: "Care while casting your vote", icon: "check", items: [
      "After receiving the ballot paper, make sure you understand the voting instructions.",
      "Put the seal correctly on the symbol of the candidate you choose.",
      "Do not put the seal on more than one symbol for a single vote.",
      "Follow the officials' instructions when folding the ballot paper and putting it in the ballot box.",
      "Keep your vote secret.",
      "Do not let anyone force you to reveal or change your choice.",
    ] },
    { title: "Beware of vote buying and undue influence", icon: "shield", items: [
      "Do not sell your vote for money, gifts or any other benefit.",
      "Do not vote under any candidate's intimidation, threats or pressure.",
      "Do not change your free decision because of personal relations, kinship or social pressure.",
      "Do not obstruct others from exercising their right to vote.",
      "Do not use illegal campaigning or intimidation to influence voters.",
    ] },
    { title: "If you see election irregularities", icon: "megaphone", items: [
      "If you see any irregularity in the polling centre, inform the presiding officer on duty.",
      "Report false votes, obstruction of voters or intimidation to the proper authorities.",
      "If necessary, complain through the Election Commission's designated complaint system.",
      "Do not get drawn into conflict while protesting an irregularity.",
      "Give true and verifiable information when making a complaint.",
      "Keep yourself safe and seek the help of law enforcement.",
    ] },
    { title: "Duties towards women, elderly and disabled voters", icon: "heart", items: [
      "Help women, elderly and disabled voters travel to the polling centre and get the facilities they need.",
      "Do not obstruct or harass any woman voter.",
      "Follow the prescribed rules for voters who are ill or need special assistance.",
      "Be mindful of ensuring equal rights and dignity for every voter.",
    ] },
    { title: "Care when using social media", icon: "share", items: [
      "Do not share unverified information, photos or videos about the election.",
      "Do not spread rumours, propaganda or provocative statements.",
      "Do not spread false information about any candidate or voter.",
      "Do not take or publish photos or videos that break the secrecy of the vote.",
    ] },
    { title: "After voting", icon: "scale", items: [
      "Do not stay at the polling centre unnecessarily after voting.",
      "Do not believe rumours or misleading information before the results are announced.",
      "Do not create any conflict or disorder over the election results.",
      "Supporters of all candidates, winning and losing, must maintain social harmony.",
      "Whatever the result, keep peace, order and brotherhood in the area.",
    ] },
  ],
  alerts: [
    "Your vote is your own right.",
    "Cast your own vote yourself.",
    "Do not sell your vote to temptation or fear.",
    "Protect the secrecy of your vote.",
    "Be alert to false votes and election irregularities.",
    "Do not obstruct others from voting.",
    "Keep the polling centre peaceful.",
    "Report irregularities to the proper authorities.",
  ],
  expectation: "We want every voter to vote according to their own conscience, judgement and free opinion. Take part in a fair and peaceful election without giving in to fear, temptation, pressure or influence of any kind.",
  closing: [
    "Your one vote is your right as a citizen.",
    "Vote with conscience and judgement, not out of fear or temptation.",
    "Be an aware voter and help ensure a peaceful election.",
  ],
  source: "Information and guidance: follow the applicable election laws, rules and instructions of the Bangladesh Election Commission.",
};
